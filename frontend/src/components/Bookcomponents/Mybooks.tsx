import { useState } from 'react'
import { Box, Button, Checkbox, Heading, HStack, Image, Text, Wrap } from '@chakra-ui/react'
import useMyBook from '../Hooks/useMybook'
import { Link, useNavigate } from 'react-router-dom';
import api from '@/services/api';

interface GenreProp {
    id: string;
    name: string;
    slug: string;
    description: string;
}

interface BookProp {
    id: string
    author: string;
    slug: string;
    title: string;
    genre: GenreProp[];
    cover_image: string;
    is_full_cover: boolean;
    isPublic: boolean
    is_published: boolean
}
const Mybooks = () => {
    const navigate = useNavigate()
    const { books, isLoading } = useMyBook()
        const [isDeleteMode, setIsDeleteMode] = useState(false)
    const [selectedBooks, setSelectedBooks] = useState<string[]>([])
    
    const handleClickBook = (bookslug:string, bookId: string) => {
        if (isDeleteMode) return // Prevent navigation in delete mode
        navigate(`/library/my-books/book-update/${bookslug}/${bookId}`)
    }
    
    
    const handleDeleteButton = () => {
        if (isDeleteMode) {
            // Cancel delete mode
            setIsDeleteMode(false)
            setSelectedBooks([])
        } else {
            // Enter delete mode
            setIsDeleteMode(true)
        }
    }
    
    const DeletecedSelection= (bookId: string, isChecked: any) => {
        if (isChecked) {
            setSelectedBooks(prev => [...prev, bookId])
        } else {
            setSelectedBooks(prev => prev.filter(id => id !== bookId))
        }
    }
    
    const handleConfirmDelete = async () => {
        if (selectedBooks.length === 0) {
            alert("Please select at least one book to delete")
            return
        }
        
        if (!window.confirm(`Are you sure you want to delete ${selectedBooks.length} book(s)? This action cannot be undone.`)) {
            return
        }
        
        try {
            // Delete all selected books
            await Promise.all(
                selectedBooks.map((bookId: string) => 
                    api.delete(`/books/editor/${bookId}/`)
                ) 
            )
            
            alert(`Successfully deleted ${selectedBooks.length} book(s)`)
            setSelectedBooks([])
            setIsDeleteMode(false)
            
            window.location.reload()

        } catch (error) {
            console.error("Delete error:", error)
            alert("Failed to delete some books. Please try again.")
        }
    }

  return (
    <Box>
        {isLoading && (
            <Text>loading...</Text>
        )}
        
        <HStack my={"10px"} justifyContent="space-between">
            <HStack>
                <Heading>My Books</Heading>
                <Link to={"/library/my-books/creating-new-book"}>
                    <Button>+New</Button>
                </Link>
            </HStack>
            <HStack>
                {isDeleteMode && selectedBooks.length > 0 && (
                    <Button 
                        size={"sm"} 
                        colorScheme="red" 
                        onClick={handleConfirmDelete}
                    >
                        Delete ({selectedBooks.length})
                    </Button>
                )}
                <Button 
                    size={"sm"} 
                    variant={"outline"} 
                    bg={isDeleteMode ? "gray.300" : "red.300"} 
                    border={"0.4px solid"}
                    onClick={handleDeleteButton}
                >
                    {isDeleteMode ? "Cancel" : "Delete"}
                </Button>
            </HStack>
        </HStack>
        <Wrap gap={"20px"}>
            {books && books.map(book => (
                <Box 
                    key={book.id}
                    position="relative"
                    onClick={() => handleClickBook(book.slug, book.id)}
                    cursor={isDeleteMode ? "default" : "pointer"} 
                    _hover={!isDeleteMode ? {shadow: "2xl", width: "110px", height:"130px"} : {}}
                    w={"100px"} h={"120px"} shadow={"xl"} border={"1px solid"} rounded={"3px"}
                >
                    {/* Checkbox in top right corner */}
                    {isDeleteMode && (
                        <Box 
                            position="absolute" 
                            top={1} 
                            right={1} 
                            zIndex={10}
                            bg="white"
                            rounded="sm"
                            p={0.5}
                        >
                            <Checkbox.Root
                                checked={selectedBooks.includes(book.id)}
                                onCheckedChange={(e) => DeletecedSelection(book.id, !!e.checked)}
                                onClick={(e) => e.stopPropagation()} // Prevent book click
                            >
                                <Checkbox.HiddenInput />
                                <Checkbox.Control />
                            </Checkbox.Root>
                        </Box>
                    )}
                    
                    {book.cover_image ? (
                        <>
                            <Image src={book.cover_image} w={"100%"} h={"83%"}/>
                            <Text textAlign={"center"} fontSize={"12px"} bg={"gray.100"}>
                                {book.is_published ? ("published"):("Draft")}
                            </Text>
                        </>
                    ):(
                        <Box bg={"orange.300"} w={'100%'} h={"100%"}>
                            <Text textAlign={"center"}>{book.title}</Text>
                            <Text textAlign={"center"} fontSize={"12px"}>
                                {book.is_published ? ("published"):("Draft")}
                            </Text>
                        </Box>
                    )}
                </Box>
            ))}
        </Wrap>
    </Box>
  )
}

export default Mybooks