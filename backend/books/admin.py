from django.contrib import admin
from .models import Book, Comment, BookLike, BookRating, Genre, EditorImage

# Register your models here.
admin.site.site_header = "OpenBook Admin"
admin.site.site_title = "OpenBook  Admin Portal"
admin.site.index_title = "Welcome to OpenBook  Admin Portal"
admin.site.register(Book)
admin.site.register(Genre)
# admin.site.register(Chapter)
admin.site.register(EditorImage)
admin.site.register(Comment)
admin.site.register(BookLike)
admin.site.register(BookRating)