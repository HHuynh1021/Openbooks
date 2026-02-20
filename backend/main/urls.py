from django.contrib import admin
from django.urls import path, include
from django.conf import settings
from django.conf.urls.static import static
from .views import check_auth, logout_view, fetch_user

urlpatterns = [
    path('admin/', admin.site.urls),
    path('api/accounts/', include('allauth.urls')),
    path('api/auth/check/', check_auth, name='check_auth'),
    path('api/auth/logout/', logout_view, name='logout'),
    path('api/auth/fetch/', fetch_user, name='fetch_user'),
    path('api/', include('books.urls')),
    path('api/', include('profiles.urls')),
]+ static(settings.MEDIA_URL, document_root=settings.MEDIA_ROOT)
