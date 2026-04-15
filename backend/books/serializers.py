from django.db.models.aggregates import Sum
from rest_framework import serializers
from .models import Book, Comment, BookLike, BookRating, Genre, EditorImage
from django.contrib.auth.models import User

class GenreSerializer(serializers.ModelSerializer):
    class Meta:
        model = Genre
        fields = ['id', 'name', 'slug', 'description']

class BookSerializer(serializers.ModelSerializer):
    author_name = serializers.SerializerMethodField()
    average_rating = serializers.SerializerMethodField()
    rating_count = serializers.SerializerMethodField()
    genre = GenreSerializer(many=True, read_only=True)
    
    class Meta:
        model = Book
        fields = "__all__"
        read_only_fields = ['author', 'genre']

    def get_author_name(self, obj):
        return obj.author.username

    def get_average_rating(self, obj):
        return obj.average_rating()

    def get_rating_count(self, obj):
        return obj.rating_count()

class EditorImageSerializer(serializers.ModelSerializer):
    class Meta:
        model = EditorImage
        fields = '__all__'
        read_only_fields = ['id',]

class CommentSerializer(serializers.ModelSerializer):
    user = serializers.StringRelatedField(read_only=True)
    class Meta:
        model = Comment
        fields = ['id', 'user', 'book', 'chapter', 'text', 'created_at']

class BookLikeSerializer(serializers.ModelSerializer):
    user = serializers.StringRelatedField(read_only=True)
    class Meta:
        model = BookLike
        fields = ['id', 'user', 'book']

class BookRatingSerializer(serializers.ModelSerializer):
    user = serializers.StringRelatedField(read_only=True)
    rating = serializers.SerializerMethodField()
    class Meta:
        model = BookRating
        fields = ['id', 'user', 'book', 'rating']
    def get_rating(self, obj):
        return obj.rating