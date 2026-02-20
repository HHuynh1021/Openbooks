from django.urls import path
from django.conf import settings
from django.contrib.staticfiles.urls import static
from . import views

urlpatterns = [
    path('books/genre/', views.GenreListView.as_view(), name='genre_list'),
    path('books/published/', views.PublishedBookListView.as_view(), name='published_books'),
    path('books/create/', views.BookCreateView.as_view(), name='book_create'),
    path('books/my/', views.MyBooksListView.as_view(), name='my_books'),
    path('books/editor/<str:id>/', views.BookEditView.as_view(), name='book_edit'),
    # chapter urls

]+ static(settings.MEDIA_URL, document_root=settings.MEDIA_ROOT)