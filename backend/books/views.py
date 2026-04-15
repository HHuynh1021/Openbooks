from rest_framework import generics
from rest_framework.permissions import AllowAny, IsAuthenticated
from rest_framework_simplejwt.authentication import JWTAuthentication
from rest_framework.authentication import SessionAuthentication
from .models import Book, Genre, BookRating, BookLike, Comment, EditorImage
from .serializers import BookSerializer, CommentSerializer, BookLikeSerializer, BookRatingSerializer, GenreSerializer
from rest_framework.parsers import MultiPartParser, FormParser
from django.db import transaction
from rest_framework.decorators import api_view, permission_classes
from rest_framework.response import Response
from rest_framework import status
from django.core.files.storage import default_storage
from django.conf import settings

class GenreListView(generics.ListAPIView):
    queryset = Genre.objects.all()
    serializer_class = GenreSerializer
    permission_classes = [AllowAny]

class PublishedBookListView(generics.ListAPIView):
    queryset = Book.objects.filter(is_published=True)
    serializer_class = BookSerializer
    permission_classes = [AllowAny]

class BookCreateView(generics.CreateAPIView):
    serializer_class = BookSerializer
    permission_classes = [IsAuthenticated]
    authentication_classes = [SessionAuthentication, JWTAuthentication]
    parser_classes = [MultiPartParser, FormParser]
    
    def perform_create(self, serializer):
        book = serializer.save(author=self.request.user)
        
        # Handle genres separately (ManyToMany field)
        genres = self.request.data.getlist('genre') if hasattr(self.request.data, 'getlist') else []
        if genres:
            book.genre.set(genres)

class MyBooksListView(generics.ListAPIView):
    serializer_class = BookSerializer
    permission_classes = [IsAuthenticated]
    authentication_classes = [SessionAuthentication, JWTAuthentication]
    def get_queryset(self):
        return Book.objects.filter(author=self.request.user)

class BookEditView(generics.RetrieveUpdateDestroyAPIView):
    queryset = Book.objects.all()
    serializer_class = BookSerializer
    permission_classes = [IsAuthenticated]
    authentication_classes = [SessionAuthentication, JWTAuthentication]
    lookup_field = 'id'
    parser_classes = [MultiPartParser, FormParser]
    
    def get_queryset(self):
        return Book.objects.filter(author=self.request.user)
    
    def perform_update(self, serializer):
        book = serializer.save()
        
        # Handle genres separately (ManyToMany field)
        genres = self.request.data.getlist('genre') if hasattr(self.request.data, 'getlist') else []
        if genres:
            book.genre.set(genres)

# @api_view(["POST"])
# def swap_chapter_order(request):
#     chapter_id = request.data["chapter_id"]
#     new_order = request.data["new_order"]
#
#     with transaction.atomic():
#         chapter = Chapter.objects.select_for_update().get(id=chapter_id)
#         book = chapter.book
#         old_order = chapter.order
#
#         if old_order == new_order:
#             return Response({"detail": "No change"}, status=status.HTTP_200_OK)
#
#         # Find the chapter currently at new_order
#         other = Chapter.objects.filter(
#             book=book,
#             order=new_order
#         ).first()
#
#         if other:
#             other.order = old_order
#             other.save()
#
#         chapter.order = new_order
#         chapter.save()
#
#     return Response({"detail": "Order updated"}, status=status.HTTP_200_OK)

class BookRatingListView(generics.ListAPIView):
    serializer_class = BookRatingSerializer
    queryset = BookRating.objects.all()
    permission_classes = [AllowAny]
class BookRatingCreateView(generics.CreateAPIView):
    serializer_class = BookRatingSerializer
    permission_classes = [IsAuthenticated]
    authentication_classes = [JWTAuthentication]


@api_view(['POST'])
@permission_classes([IsAuthenticated])
def upload_editor_image(request):
    file = request.FILES.get('image')
    if not file:
        return Response({"error": "No file"}, status=400)

    book_id = request.data.get('book_id') or None

    instance = EditorImage.objects.create(
        image=file,
        book_id=book_id  # optional, pass from frontend
    )

    image_url = request.build_absolute_uri(instance.image.url)
    return Response({"url": image_url})
