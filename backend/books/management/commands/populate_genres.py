from django.core.management.base import BaseCommand
from books.models import Genre


class Command(BaseCommand):
    help = 'Populates the database with default book genres'

    def handle(self, *args, **kwargs):
        genres_data = [
            # Fiction Genres
            ('Literary Fiction', 'Serious, character-driven narratives with artistic merit'),
            ('Mystery/Thriller', 'Suspenseful stories involving crime, investigation, or danger'),
            ('Science Fiction', 'Speculative fiction based on scientific concepts and future technology'),
            ('Fantasy', 'Imaginative fiction featuring magic, mythical creatures, and alternate worlds'),
            ('Romance', 'Love stories focused on romantic relationships'),
            ('Historical Fiction', 'Fiction set in a specific historical period'),
            ('Horror', 'Fiction designed to frighten, scare, or startle readers'),
            ('Adventure', 'Exciting stories involving journeys, quests, and exploration'),
            ('Crime/Detective', 'Stories centered around criminal investigations and law enforcement'),
            ('Dystopian', 'Fiction set in an oppressive, totalitarian, or degraded society'),
            ('Contemporary Fiction', 'Modern-day stories reflecting current social issues'),
            ('Young Adult', 'Fiction targeted at teenage readers aged 12-18'),
            ('Magical Realism', 'Realistic fiction with magical or fantastical elements'),
            ('Satire', 'Humorous criticism of human folly and vice'),
            ('Western', 'Stories set in the American Old West'),
            ('Gothic', 'Dark, mysterious fiction often featuring supernatural elements'),
            ('Paranormal', 'Fiction involving supernatural phenomena and beings'),
            ('Urban Fiction', 'Contemporary stories set in urban environments'),

            # Non-Fiction Genres
            ('Biography/Autobiography', 'Life stories of real people'),
            ('Memoir', 'Personal narratives focusing on specific experiences or periods'),
            ('Self-Help/Personal Development', 'Books aimed at personal improvement and growth'),
            ('Business/Economics', 'Books about business practices, entrepreneurship, and economics'),
            ('History', 'Non-fiction accounts of historical events and periods'),
            ('Science/Nature', 'Books exploring scientific topics and the natural world'),
            ('Philosophy', 'Examination of fundamental questions about existence, knowledge, and ethics'),
            ('Psychology', 'Studies of human behavior, mind, and mental processes'),
            ('True Crime', 'Non-fiction accounts of actual criminal cases'),
            ('Travel', 'Books about travel experiences, destinations, and cultures'),
            ('Cooking/Food', 'Recipes, culinary techniques, and food culture'),
            ('Health/Fitness', 'Books about physical health, exercise, and wellness'),
            ('Politics', 'Books about political systems, ideologies, and current affairs'),
            ('Religion/Spirituality', 'Books exploring faith, belief systems, and spiritual practices'),
            ('Art/Photography', 'Books about visual arts, artistic techniques, and photography'),
            ('Education/Academic', 'Scholarly works and educational materials'),

            # Other Genres
            ('Poetry', 'Literary work in verse form'),
            ('Drama/Plays', 'Written works intended for theatrical performance'),
            ('Comics/Graphic Novels', 'Visual storytelling through sequential art'),
            ("Children's Books", 'Books written for young children'),
            ('Humor', 'Books intended to amuse and entertain'),
            ('Essays', 'Short non-fiction compositions on specific topics'),
        ]

        created_count = 0
        existing_count = 0

        for name, description in genres_data:
            genre, created = Genre.objects.get_or_create(
                name=name,
                defaults={'description': description}
            )

            if created:
                created_count += 1
                self.stdout.write(
                    self.style.SUCCESS(f'✓ Created: {name}')
                )
            else:
                existing_count += 1
                self.stdout.write(
                    self.style.WARNING(f'- Already exists: {name}')
                )

        self.stdout.write(
            self.style.SUCCESS(
                f'\n{"=" * 50}\n'
                f'Summary:\n'
                f'  Created: {created_count} genres\n'
                f'  Already existed: {existing_count} genres\n'
                f'  Total: {created_count + existing_count} genres\n'
                f'{"=" * 50}'
            )
        )