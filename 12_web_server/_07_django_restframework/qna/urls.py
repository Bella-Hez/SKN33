from django.urls import path, include
from rest_framework.routers import DefaultRouter

from .views import QuestionViewSet, AnswerViewSet

# Router는 ViewSet의 메서드를 URL에 자동으로 연결한다.
# GET 목록은 list, POST 목록은 create, GET 상세는 retrieve, PATCH 상세는
# partial_update, DELETE 상세는 destroy로 매핑된다.
router = DefaultRouter()
router.register('questions', QuestionViewSet)
router.register('answers', AnswerViewSet)

urlpatterns = [path('', include(router.urls))]
