from django.urls import path
from . import views

app_name = 'first'
urlpatterns = [
    path('', views.index, name='index'),
    path('greeting/', views.greeting, name='greeting'),
    path('foo/', views.foo, name='foo'),
    path('bar/', views.bar, name='bar')
] # 아무것도 없는 주소로 요청하면 views.index로 연결하여 hellow world 출력
