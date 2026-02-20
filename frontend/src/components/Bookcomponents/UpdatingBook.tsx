import { useEffect, useState, useRef } from 'react'
import useMyBook from '../Hooks/useMybook'
import useGenre from '../Hooks/useGenre'
import { useNavigate, useParams } from 'react-router'
import api from '@/services/api'
import { Box, Checkbox, Field, Input, Wrap, Textarea, HStack, FileUpload, Icon, Center, Button, Container, Text, Image, VStack, Splitter, Heading, Stack } from '@chakra-ui/react'
import { LuUpload } from 'react-icons/lu';
import RichTexteditor from '../Chakraeditor/Richtexteditor'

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
    content: string;
    genre: GenreProp[]
    cover_image: string;
    is_full_cover: boolean;
    isPublic: boolean
    is_published: boolean
}
const UpdatingBook = () => {
    const editorRef = useRef<{ getHTML: () => string; getContent: () => any }>(null)

    const navigate = useNavigate()
    const [coverImage, setCoverImage] = useState(null)
    const [currentCoverImage, setCurrentCoverImage] = useState(null)
    const [user, setUser] = useState(null)
    const [selectedGenres, setSelectedGenres] = useState([])
    const [isSubmitting, setIsSubmitting] = useState(false)
    const { genres, isLoading } = useGenre()
    const { bookId } = useParams()
    const { books } = useMyBook()
    
    console.log("books data: ", books)
    console.log("📸 Current cover image:", coverImage)
    
    const [formBookUpdate, setFormBookUpdate] = useState({
        author: "",
        title: "",
        genre: [],
        content: "",
        description: "",
        is_full_cover: false,
        is_published: false,
    })
    
    useEffect(() => {
        // Fetch the book directly from API to get all data including genres
        const fetchBookData = async () => {
            if (!bookId) return
            
            try {
                const res = await api.get(`/books/editor/${bookId}/`)
                const foundBook = res.data
                console.log("Fetched book data from API:", foundBook)
                console.log("book genres:", foundBook?.genre)
                
                setFormBookUpdate({
                    author: foundBook.author || user?.id || "",
                    title: foundBook.title || "",
                    genre: foundBook.genre || [],
                    content: foundBook.content || "",
                    description: foundBook.description || "",
                    is_full_cover: foundBook.is_full_cover || false,
                    is_published: foundBook.is_published || false,
                });
                
                // Store current cover image
                if (foundBook.cover_image) {
                    setCurrentCoverImage(foundBook.cover_image);
                }
                
                // Extract and set genre IDs
                if (foundBook.genre && Array.isArray(foundBook.genre) && foundBook.genre.length > 0) {
                    const genreIds = foundBook.genre.map(g => {
                        // Handle both object and string/id formats
                        const geneId = typeof g === 'object' ? g.id : g;
                        console.log("Extracted genre ID:", geneId, "Type:", typeof geneId);
                        return geneId;
                    });
                    console.log("All extracted genre IDs:", genreIds);
                    setSelectedGenres(genreIds);
                } else {
                    console.log("No genres found or not an array:", foundBook.genre);
                    setSelectedGenres([]);
                }
            } catch (error) {
                console.error("Error fetching book:", error)
                // Fallback to useMyBook data
                if (books && books.length > 0) {
                    const foundBook = books.find(b => b.id === bookId)
                    if (foundBook?.genre) {
                        const genreIds = Array.isArray(foundBook.genre) 
                            ? foundBook.genre.map(g => typeof g === 'object' ? g.id : g)
                            : [];
                        setSelectedGenres(genreIds);
                    }
                }
            }
        }
        
        fetchBookData();
    }, [bookId]);
    
    useEffect(() => {
        const checkAuth = async () => {
            try {
                const res = await api.get('/auth/check/')
                setUser(res.data.user)
            } catch {
                setUser(null)
            }
        }
        checkAuth()
    }, [])
    
    useEffect(() => {
        if (user?.id) {
            setFormBookUpdate((prev) => ({ ...prev, author: user?.id }));
        }
    }, [user]);
    
    const handleBookChange = (e) => {
        const { name, value } = e.target;
        setFormBookUpdate((prev) => ({
            ...prev, [name]: value,
        }))
    }
    
    const handleGenreToggle = (id) => {
        setSelectedGenres(prev => {
            const isSelected = prev.includes(id);
            const newSelection = isSelected 
                ? prev.filter(gid => gid !== id)
                : [...prev, id];
            
            return newSelection;
        });
    };
    
    const handleFullCoverChange = (details: any) => {
        setFormBookUpdate((prev) => ({
            ...prev,
            is_full_cover: details.checked,
        }));
    };
    const handleIsPublishedChange = (details: any) => {
        setFormBookUpdate((prev) => ({
            ...prev,
            is_published: details.checked,
        }));
    };
    
    // ✅ FIXED: Better file handling
    const handleCoverImageChange = (details) => {
        console.log("📸 FileUpload details:", details);
        
        if (details.acceptedFiles && details.acceptedFiles.length > 0) {
            const file = details.acceptedFiles[0];
            console.log("📸 File selected:", file.name, file.size, file.type);
            setCoverImage(file);
        } else {
            console.warn("⚠️ No file in acceptedFiles");
        }
    }
    
    const handleUpdateBook = async (e) => {
        e.preventDefault()
        const editorContent = editorRef.current?.getHTML?.() || ''
        if (!user?.id) {
            alert("Please login to update books")
            return
        }
        if (selectedGenres.length === 0) {
            alert("Please select at least one genre");
            return;
        }
        
        setIsSubmitting(true)
        
        const data = new FormData()
        data.append("author", formBookUpdate.author)
        data.append("title", formBookUpdate.title)
        data.append("content", editorContent)
        data.append("description", formBookUpdate.description)
        
        selectedGenres.forEach((genre: GenreProp) => {
            data.append("genre", genre)
        })
        
        data.append("is_full_cover", formBookUpdate.is_full_cover)
        data.append("is_published", formBookUpdate.is_published)
        
        // ✅ Debug: Check if coverImage exists
        if (coverImage) {
            data.append("cover_image", coverImage);
        } else {
            console.log("⚠️ No cover image to upload");
        }
        
        for (let pair of data.entries()) {
            console.log(pair[0], pair[1]);
        }
        
        const url = `books/editor/${bookId}/`
        
        try {
            const response = await api.put(url, data, {
                headers: {
                    'Content-Type': 'multipart/form-data'
                }
            })
            
            console.log("✅ Book updated successfully:", response.data)
            alert("Book updated successfully!")
            
            // ✅ FIXED: Correct navigation syntax
            navigate("/library/my-books")
            
        } catch(err) {
            console.error("❌ Error updating book:", err.response?.data || err.message)
            alert(`Error updating book: ${err.response?.data?.message || err.message}`)
        } finally {
            setIsSubmitting(false)
        }
    }
    
    return (
        <Box>
            <HStack justifyContent={"space-between"} mb={"10px"} p={"10px"}
                shadow={"1px 1px 15px 5px #D68709"} rounded={"5px"}>
                <Heading>Update Book</Heading>
                <HStack gap={"30px"}>
                    <Box border={"0.3px solid"} p={"5px"} rounded={"3px"}>
                        <Checkbox.Root
                            
                            checked={formBookUpdate.is_published}
                            onCheckedChange={handleIsPublishedChange}
                        >
                            <Checkbox.HiddenInput />
                            <Checkbox.Control />
                            <Checkbox.Label>Is Published</Checkbox.Label>
                        </Checkbox.Root>
                    </Box>
                    <Button
                        variant={"outline"} 
                        bg={'gray.200'}
                        color={"blue"}
                        type='submit' 
                        disabled={selectedGenres.length === 0 || isSubmitting}
                        loading={isSubmitting}
                        onClick={handleUpdateBook}
                    >
                        {isSubmitting ? "Updating..." : "Save"}
                    </Button>
                </HStack>

            </HStack>
            <Box p={"10px"} shadow={"1px 1px 15px 5px #D68709"} rounded={"7px"}>
                <Splitter.Root panels={[{id: 'a'}, {id: 'b'}]} defaultSize={[20, 80]}>
                    <Splitter.Panel id='a'>
                        <Stack gap={"10px"}>
                            <Field.Root required mb={4}>
                                <HStack justifyContent={"space-between"}>
                                    <Field.Label>
                                        Title <Field.RequiredIndicator />
                                    </Field.Label>
                                    <Input
                                        type='text'
                                        name="title"
                                        value={formBookUpdate.title}
                                        onChange={handleBookChange}
                                        placeholder='Book Title'
                                    />
                                </HStack>
                            </Field.Root>
                            
                            <Field.Root mb={4}>
                                <Field.Label mb={2}>
                                    Genres (Click multiple) <Field.RequiredIndicator />
                                </Field.Label>
                                <Wrap 
                                    gap={'10px'} 
                                    maxH={"300px"}
                                    overflowY={"auto"}
                                    p={"15px"} 
                                    rounded={"5px"} 
                                    border={"2px solid"}
                                    borderColor="gray.300"
                                    bg="gray.50"
                                >
                                    {isLoading ? (
                                        <Box>Loading genres...</Box>
                                    ) : (
                                        genres.map((genre) => {
                                            // Simple direct comparison of IDs
                                            const isChecked = selectedGenres.includes(genre.id);
                                            
                                            return (
                                                <Box 
                                                    key={genre.id} 
                                                    minW={"140px"}
                                                    p={2}
                                                    bg={isChecked ? "blue.100" : "white"}
                                                    border="2px solid"
                                                    borderColor={isChecked ? "blue.500" : "gray.200"}
                                                    rounded="md"
                                                    cursor="pointer"
                                                    onClick={() => handleGenreToggle(genre.id)}
                                                    transition="all 0.2s"
                                                    _hover={{
                                                        borderColor: "blue.400",
                                                        bg: isChecked ? "blue.200" : "gray.50",
                                                        transform: "scale(1.02)"
                                                    }}
                                                >
                                                    <Checkbox.Root checked={isChecked}>
                                                        <Checkbox.HiddenInput />
                                                        <Checkbox.Control />
                                                        <Checkbox.Label>
                                                            {genre.name} {isChecked && "✓"}
                                                        </Checkbox.Label>
                                                    </Checkbox.Root>
                                                </Box>
                                            );
                                        })
                                    )}
                                </Wrap>
                                {selectedGenres.length > 0 && (
                                    <Text fontSize="sm" color="green.600" fontWeight="bold" mt={2}>
                                        ✓ {selectedGenres.length} genre(s) selected
                                    </Text>
                                )}
                            </Field.Root>
                            
                            <VStack>
                                <VStack gap={2} align="stretch">
                                    <FileUpload.Root
                                        maxW="md"
                                        alignItems="stretch"
                                        maxFiles={1}
                                        accept="image/*"
                                        onFileChange={handleCoverImageChange}
                                    >
                                        <FileUpload.HiddenInput />
                                        <FileUpload.Dropzone>
                                            <Icon size="lg" color="fg.muted">
                                                <LuUpload />
                                            </Icon>
                                            <FileUpload.DropzoneContent>
                                                <Box>Drag and drop cover image</Box>
                                                <Box color="fg.muted">up to 5MB</Box>
                                            </FileUpload.DropzoneContent>
                                        </FileUpload.Dropzone>
                                        <FileUpload.List />
                                    </FileUpload.Root>
                                    
                                    {/* Show selected new file or current cover image */}
                                    {coverImage && (
                                        <Text fontSize="sm" color="green.600" fontWeight="bold">
                                            ✓ New image: {coverImage.name}
                                        </Text>
                                    )}

                                </VStack>
                                
                                <Checkbox.Root
                                    checked={formBookUpdate.is_full_cover}
                                    onCheckedChange={handleFullCoverChange}
                                >
                                    <Checkbox.HiddenInput />
                                    <Checkbox.Control />
                                    <Checkbox.Label>Is Cover Image</Checkbox.Label>
                                </Checkbox.Root>
                                {!coverImage && currentCoverImage && (
                                    <VStack w={"100%"}>
                                        <Text fontSize="sm" fontWeight="bold">Current Cover:</Text>
                                        <Image 
                                            src={currentCoverImage} 
                                            alt="Current cover" 
                                            maxH="150px" 
                                            maxW="100px"
                                            objectFit="cover"
                                            border="1px solid"
                                            borderColor="gray.200"
                                            rounded="md"
                                        />
                                    </VStack>
                                )}    
                            </VStack>
                            <Field.Root mb={4}>
                                <Field.Label>Description</Field.Label>
                                <Textarea
                                    autoresize
                                    name="description"
                                    value={formBookUpdate.description}
                                    onChange={handleBookChange}
                                    placeholder='Describe your book'
                                    minH="100px"
                                />
                            </Field.Root>
                        </Stack>
                    </Splitter.Panel>
                    <Splitter.ResizeTrigger id='a:b'/>
                    <Splitter.Panel id='b'>
                        <Box>
                            <RichTexteditor ref={editorRef} content={formBookUpdate.content} />
                        </Box>
                    </Splitter.Panel>
                </Splitter.Root>
            </Box>
        </Box>
    )
}

export default UpdatingBook