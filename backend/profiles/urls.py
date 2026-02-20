# urls.py
from django.urls import path
from .views import ListFavoritesView, UserProfileView

urlpatterns = [
    # path('profile/', UserProfileView.as_view(), name='user-profile'),
    path('profile/', UserProfileView.as_view(), name='profile-editor'),
    path('profile/favorites/', ListFavoritesView.as_view(), name='list-favorites'),
]