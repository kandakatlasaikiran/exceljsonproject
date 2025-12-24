import json
import pandas as pd
from django.shortcuts import render
from django.http import JsonResponse, HttpResponse
from django.views.decorators.csrf import csrf_exempt
from openpyxl import Workbook
from openpyxl.styles import Font, PatternFill, Alignment
import os
import uuid

def index(request):
    """Main page view"""
    return render(request, 'converter/index.html')

def detect_file_type(file):
    """Auto-detect file type based on content and extension"""
    file_name = file.name.lower()
    
    if file_name.endswith(('.xlsx', '.xls')):
        return 'excel'
    elif file_name.endswith('.json'):
        return 'json'
    
    try:
        file.seek(0)
        content = file.read(100).decode('utf-8')
        file.seek(0)
        if content.strip().startswith('{') or content.strip().startswith('['):
            return 'json'
    except:
        pass
    
    return 'unknown'

@csrf_exempt
def convert_file(request):
    """Handle file conversion with auto-detection"""
    if request.method != 'POST':
        return JsonResponse({'error': 'Only POST requests allowed'}, status=405)
    
    if 'file' in request.FILES:
        uploaded_file = request.FILES['file']
        file_type = detect_file_type(uploaded_file)
        
        if file_type == 'json':
            return json_to_excel_file(uploaded_file)
        elif file_type == 'excel':
            return excel_to_json_file(uploaded_file)
        else:
            return JsonResponse({'error': 'Unsupported file type'}, status=400)
    
    elif 'jsonData' in request.POST:
        json_data = request.POST.get('jsonData')
        return json_to_excel_text(json_data)
    
    return JsonResponse({'error': 'No file or data provided'}, status=400)

def json_to_excel_file(json_file):
    """Convert uploaded JSON file to Excel"""
    try:
        json_data = json.load(json_file)
        return create_excel_from_json(json_data)
    except json.JSONDecodeError:
        return JsonResponse({'error': 'Invalid JSON file'}, status=400)
    except Exception as e:
        return JsonResponse({'error': str(e)}, status=500)

def json_to_excel_text(json_text):
    """Convert JSON text to Excel"""
    try:
        json_data = json.loads(json_text)
        return create_excel_from_json(json_data)
    except json.JSONDecodeError:
        return JsonResponse({'error': 'Invalid JSON format'}, status=400)
    except Exception as e:
        return JsonResponse({'error': str(e)}, status=500)

def create_excel_from_json(json_data):
    """Create Excel file from JSON data - FIXED for Windows file locking"""
    try:
        if isinstance(json_data, list):
            df = pd.DataFrame(json_data)
        elif isinstance(json_data, dict):
            df = pd.DataFrame([json_data])
        else:
            return JsonResponse({'error': 'JSON must be an object or array'}, status=400)
        
        wb = Workbook()
        ws = wb.active
        ws.title = "Data"
        
        headers = df.columns.tolist()
        for col_num, header in enumerate(headers, 1):
            cell = ws.cell(row=1, column=col_num, value=header)
            cell.font = Font(bold=True, color='FFFFFF')
            cell.fill = PatternFill(start_color='4472C4', end_color='4472C4', fill_type='solid')
            cell.alignment = Alignment(horizontal='center', vertical='center')
        
        for row_num, row_data in enumerate(df.values, 2):
            for col_num, value in enumerate(row_data, 1):
                cell = ws.cell(row=row_num, column=col_num, value=value)
                cell.alignment = Alignment(horizontal='left', vertical='center')
        
        for column in ws.columns:
            max_length = 0
            column_letter = column[0].column_letter
            for cell in column:
                try:
                    if len(str(cell.value)) > max_length:
                        max_length = len(str(cell.value))
                except:
                    pass
            adjusted_width = min(max_length + 2, 50)
            ws.column_dimensions[column_letter].width = adjusted_width
        
        # FIX: Use unique filename and ensure file is closed properly
        temp_dir = os.path.join(os.path.dirname(__file__), 'temp')
        os.makedirs(temp_dir, exist_ok=True)
        
        temp_filename = f"temp_{uuid.uuid4().hex}.xlsx"
        temp_path = os.path.join(temp_dir, temp_filename)
        
        # Save the workbook
        wb.save(temp_path)
        
        # Read the file content
        with open(temp_path, 'rb') as f:
            file_content = f.read()
        
        # Delete the temporary file
        try:
            os.unlink(temp_path)
        except:
            pass  # If deletion fails, it's okay
        
        # Create response
        response = HttpResponse(
            file_content,
            content_type='application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'
        )
        response['Content-Disposition'] = 'attachment; filename="converted.xlsx"'
        return response
            
    except Exception as e:
        return JsonResponse({'error': f'Conversion failed: {str(e)}'}, status=500)

def excel_to_json_file(excel_file):
    """Convert Excel file to JSON"""
    try:
        df = pd.read_excel(excel_file, engine='openpyxl')
        df = df.where(pd.notnull(df), None)
        json_data = df.to_dict(orient='records')
        json_str = json.dumps(json_data, indent=2)
        
        response = HttpResponse(json_str, content_type='application/json')
        response['Content-Disposition'] = 'attachment; filename="converted.json"'
        return response
        
    except Exception as e:
        return JsonResponse({'error': f'Conversion failed: {str(e)}'}, status=500)

@csrf_exempt
def detect_type(request):
    """Detect file type endpoint"""
    if request.method != 'POST' or 'file' not in request.FILES:
        return JsonResponse({'error': 'No file provided'}, status=400)
    
    uploaded_file = request.FILES['file']
    file_type = detect_file_type(uploaded_file)
    
    return JsonResponse({
        'file_type': file_type,
        'file_name': uploaded_file.name,
        'file_size': uploaded_file.size
    })
