from django.contrib import admin
from .models import Book, Comment, BookLike, BookRating, Genre

# Register your models here.
admin.site.site_header = "Metoo Admin"
admin.site.site_title = "Metoo Admin Portal"
admin.site.index_title = "Welcome to Metoo Admin Portal"
admin.site.register(Book)
admin.site.register(Genre)
# admin.site.register(Chapter)
# admin.site.register(ChapterImage)
admin.site.register(Comment)
admin.site.register(BookLike)
admin.site.register(BookRating)