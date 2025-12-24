from django.urls import path
from . import views

urlpatterns = [
    path('', views.index, name='index'),
    path('convert/', views.convert_file, name='convert'),
    path('detect/', views.detect_type, name='detect'),
]
