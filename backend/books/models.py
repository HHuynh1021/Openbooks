# books/models.py
from django.db import models
from django.contrib.auth.models import User
from django.db.models import Avg
from django.core.validators import MinValueValidator, MaxValueValidator
from autoslug import AutoSlugField
from core.utils import custom_id

# Create wrapper functions for each model
def default_book_id():
    return custom_id(length=26)  # Standard ULID length

def default_genre_id():
    return custom_id(length=26)

# def default_chapter_id():
#     return custom_id(length=26)

def default_editor_image_id():
    return custom_id(length=26)

def default_comment_id():
    return custom_id(length=26)

def default_book_like_id():
    return custom_id(length=26)

def default_book_rating_id():
    return custom_id(length=26)


class Genre(models.Model):
    id = models.CharField(
        primary_key=True, 
        default=default_genre_id,  # Changed
        max_length=26,  # Changed from 255
        editable=False
    )
    name = models.CharField(max_length=255)
    slug = AutoSlugField(populate_from='name', unique=True, null=True, blank=True)
    description = models.TextField(blank=True)

    class Meta:
        ordering = ['name']
    
    def __str__(self):
        return self.name


class Book(models.Model):
    id = models.CharField(
        primary_key=True, 
        default=default_book_id,  # Changed
        max_length=26,  # Changed from 255
        editable=False
    )
    author = models.ForeignKey(
        User,
        on_delete=models.CASCADE,
        related_name="books"
    )
    title = models.CharField(max_length=255)
    slug = AutoSlugField(populate_from='title', unique=True, null=True, blank=True)
    genre = models.ManyToManyField(Genre, related_name="books", blank=True)
    content = models.TextField(blank=True, null=True)
    description = models.TextField(blank=True)
    cover_image = models.ImageField(upload_to="book_covers/", blank=True, null=True)
    is_full_cover = models.BooleanField(default=False)
    isPublic = models.BooleanField(default=False)
    is_published = models.BooleanField(default=False)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)
    
    def average_rating(self):
        return self.ratings.aggregate(avg=Avg("rating"))["avg"] or 0

    def rating_count(self):
        return self.ratings.count()
    
    def __str__(self):
        return self.title


# class Chapter(models.Model):
#     id = models.CharField(
#         primary_key=True, 
#         default=default_chapter_id,  # Changed
#         max_length=26,  # Changed from 255
#         editable=False
#     )
#     book = models.ForeignKey(
#         Book,
#         on_delete=models.CASCADE,
#         related_name="chapters"
#     )
#     title = models.CharField(max_length=255)
#     content = models.TextField()
#     order = models.PositiveIntegerField()
#     is_published = models.BooleanField(default=False)
#     created_at = models.DateTimeField(auto_now_add=True)
#     updated_at = models.DateTimeField(auto_now=True)

#     class Meta:
#         ordering = ["order"]

#     def __str__(self):
#         return f"{self.book.title} - {self.title}"


class EditorImage(models.Model):
    id = models.CharField(
        primary_key=True,
        default=default_editor_image_id,  # Changed
        max_length=26,  # Changed from 255
        editable=False
    )
    book = models.ForeignKey(
        Book,
        on_delete=models.CASCADE,
        related_name="editor_images",
        null=True,
        blank=True  # optional — image may be uploaded before book is saved
    )
    image = models.ImageField(upload_to="chapter_images/")
    alt_text = models.CharField(max_length=255, blank=True)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)
    def __str__(self):
        return f"Image {self.id} for {self.book.title if self.book else 'unassigned book'}"


class Comment(models.Model):
    id = models.CharField(
        primary_key=True, 
        default=default_comment_id,  # Changed
        max_length=26,  # Changed from 255
        editable=False
    )
    user = models.ForeignKey(User, on_delete=models.CASCADE, related_name="comments")
    book = models.ForeignKey(Book, on_delete=models.CASCADE, related_name="comments")
    text = models.TextField()
    created_at = models.DateTimeField(auto_now_add=True)


class BookLike(models.Model):
    id = models.CharField(
        primary_key=True, 
        default=default_book_like_id,  # Changed
        max_length=26,  # Changed from 255
        editable=False
    )
    user = models.ForeignKey(User, on_delete=models.CASCADE)
    book = models.ForeignKey(Book, on_delete=models.CASCADE)
    
    class Meta:
        unique_together = ("user", "book")


class BookRating(models.Model):
    id = models.CharField(
        primary_key=True, 
        default=default_book_rating_id,  # Changed
        max_length=26,  # Changed from 255
        editable=False
    )
    user = models.ForeignKey(
        User,
        on_delete=models.CASCADE,
        related_name="book_ratings"
    )
    book = models.ForeignKey(
        "Book",
        on_delete=models.CASCADE,
        related_name="ratings"
    )
    rating = models.PositiveSmallIntegerField(
        validators=[MinValueValidator(1), MaxValueValidator(5)]
    )
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        unique_together = ("user", "book")

    def __str__(self):
        return f"{self.user.username} → {self.book.title} ({self.rating})"