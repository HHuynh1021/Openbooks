import { useEffect, useState, useRef } from 'react'
import type { ChangeEvent } from 'react'
import useMyBook from '../Hooks/useMybook'
import useGenre from '../Hooks/useGenre'
import { useNavigate, useParams } from 'react-router'
import api from '@/services/api'
import axios from 'axios'
import { Box, Checkbox, Field, Input, Textarea, HStack, FileUpload, Icon, 
    Button, Text, Image, VStack, Heading, 
    Listbox, createListCollection, 
    Flex,
    List} from '@chakra-ui/react'
import { LuUpload } from 'react-icons/lu';
import RichTexteditor from '../Chakraeditor/Richtexteditor'

interface GenreProp {
    id: string;
    name: string;
    slug: string;
    description: string;
}

interface UserProp {
    id: string;
}

interface FormBookUpdate {
    author: string;
    title: string;
    genre: string[];
    content: string;
    description: string;
    is_full_cover: boolean;
    is_published: boolean;
}

interface CheckedChangeDetails {
    checked: boolean | 'indeterminate';
}

interface FileUploadDetails {
    acceptedFiles?: File[];
}

interface SelectionDetails {
    value: string[];
}

const UpdatingBook = () => {
    const editorRef = useRef<{ getHTML: () => string; getContent: () => unknown }>(null)

    const navigate = useNavigate()
    const [coverImage, setCoverImage] = useState<File | null>(null)
    const [currentCoverImage, setCurrentCoverImage] = useState<string | null>(null)
    const [user, setUser] = useState<UserProp | null>(null)
    const [selectedGenres, setSelectedGenres] = useState<string[]>([])
    const [isSubmitting, setIsSubmitting] = useState(false)
    const { genres, isLoading } = useGenre()
    const { bookId } = useParams()
    const { books } = useMyBook()
    const [selectedItem, setSelectedItem] = useState('content')


    
    const [formBookUpdate, setFormBookUpdate] = useState<FormBookUpdate>({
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
                // console.log("Fetched book data from API:", foundBook)
                // console.log("book genres:", foundBook?.genre)
                
                setFormBookUpdate({
                    author: foundBook.author || "",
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
                    const genreIds = foundBook.genre.map((g: GenreProp | string) => {
                        // Handle both object and string/id formats
                        const geneId = typeof g === 'object' ? g.id : g;
                        // console.log("Extracted genre ID:", geneId, "Type:", typeof geneId);
                        return geneId;
                    });
                    // console.log("All extracted genre IDs:", genreIds);
                    setSelectedGenres(genreIds);
                } else {
                    // console.log("No genres found or not an array:", foundBook.genre);
                    setSelectedGenres([]);
                }
            } catch (error) {
                console.error("Error fetching book:", error)
                // Fallback to useMyBook data
                if (books && books.length > 0) {
                    const foundBook = books.find(b => b.id === bookId)
                    if (foundBook?.genre) {
                        const genreIds = Array.isArray(foundBook.genre) 
                            ? foundBook.genre.map((g: GenreProp | string) => typeof g === 'object' ? g.id : g)
                            : [];
                        setSelectedGenres(genreIds);
                    }
                }
            }
        }
        
        fetchBookData();
    }, [bookId, books]);
    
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
    
    const handleBookChange = (e: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
        const { name, value } = e.target;
        setFormBookUpdate((prev) => ({
            ...prev, [name]: value,
        }))
    }

    const handleFullCoverChange = (details: CheckedChangeDetails) => {
        setFormBookUpdate((prev) => ({
            ...prev,
            is_full_cover: details.checked === true,
        }));
    };
    const handleIsPublishedChange = (details: CheckedChangeDetails) => {
        setFormBookUpdate((prev) => ({
            ...prev,
            is_published: details.checked === true,
        }));
    };
    
    // ✅ FIXED: Better file handling
    const handleCoverImageChange = (details: FileUploadDetails) => {
        // console.log("📸 FileUpload details:", details);
        
        if (details.acceptedFiles && details.acceptedFiles.length > 0) {
            const file = details.acceptedFiles[0];
            console.log("📸 File selected:", file.name, file.size, file.type);
            setCoverImage(file);
        } else {
            console.warn("⚠️ No file in acceptedFiles");
        }
    }
    
    const handleUpdateBook = async (e: { preventDefault: () => void }) => {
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
        
        selectedGenres.forEach((genre: string) => {
            data.append("genre", genre)
        })
        
        data.append("is_full_cover", String(formBookUpdate.is_full_cover))
        data.append("is_published", String(formBookUpdate.is_published))
        
        // ✅ Debug: Check if coverImage exists
        if (coverImage) {
            data.append("cover_image", coverImage);
        } else {
            console.log("⚠️ No cover image to upload");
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
            
        } catch(err: unknown) {
            const responseMessage = axios.isAxiosError(err)
                ? (err.response?.data as { message?: string } | undefined)?.message
                : undefined
            const fallbackMessage = err instanceof Error ? err.message : 'Unknown error'
            console.error("❌ Error updating book:", axios.isAxiosError(err) ? err.response?.data : fallbackMessage)
            alert(`Error updating book: ${responseMessage || fallbackMessage}`)
        } finally {
            setIsSubmitting(false)
        }
    }
    const genre_name = genres.filter((g: GenreProp) => selectedGenres.includes(g.id)).map(g => g.name)
    // console.log("genre_name: ", genre_name)

    const genreCollection = createListCollection({
        items: genres.map(genre => ({
        label: genre.name,
        value: genre.id
        }))
    })

    

    const book_items = createListCollection({
        items: [
            {
                label: "Change Title",
                value: 'title'
            },
            {
                label: "Change Genres",
                value: "genre"
            },
            {
                label: "Change Cover Image",
                value: "cover"
            },
            {
                label: "Change Description",
                value: "description"
            },
            {
                label: "Change Contents",
                value: "content"
            },
        ]
    })

    const handleSelectionChange = (details: SelectionDetails) => {
        if(details.value.length > 0) {
            setSelectedItem(details.value[0])
        }
    }
    const currentItem = book_items.items.find((item) => item.value === selectedItem)

    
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

            <Flex>
                <Listbox.Root
                    maxW={"200px"} 
                    collection={book_items} value={[selectedItem]} 
                    onValueChange={handleSelectionChange}>
                    <Listbox.Content>
                        {book_items.items.map((item) => (
                            <Listbox.Item item={item} key={item.value}>
                                <Listbox.ItemText>{item.label}</Listbox.ItemText>
                                <Listbox.ItemIndicator/>
                            </Listbox.Item>
                        ))}
                    </Listbox.Content>
                </Listbox.Root>
                <Box flex={"1"} p={"10px"}>
                    {currentItem && currentItem.value === 'title' && (
                        <Box w={"100%"} border={"1px solid"} px={"10px"} py={"20px"} rounded={"7px"}>
                            <Field.Root required>
                                <HStack gap={"20px"} w={'100%'}>
                                    <Field.Label w={"10%"}>
                                        Change Title <Field.RequiredIndicator />
                                    </Field.Label>
                                    <Input
                                        w={"80%"}
                                        type='text'
                                        name="title"
                                        value={formBookUpdate.title}
                                        onChange={handleBookChange}
                                        placeholder='Book Title'
                                    />
                                </HStack>
                            </Field.Root>
                        </Box>
                    )} 
                    {currentItem && currentItem.value === 'genre' && (
                        <Box w={"100%"} border={"1px solid"} px={"10px"} py={"20px"} rounded={"7px"}>
                            <Listbox.Root
                                collection={genreCollection}
                                value={selectedGenres}
                                onValueChange={(details: SelectionDetails) => setSelectedGenres(details.value)}
                                selectionMode='multiple'
                                disabled={isLoading}
                            >
                                <Listbox.Label fontWeight={"bold"}>Selected Genres:</Listbox.Label>
                                {genre_name.map((item, idx) => (
                                    <List.Root key={idx} mx={"30px"}>
                                        <List.Item color={"blue"}>{item}</List.Item>
                                    </List.Root>
                                ))}
                                <Listbox.Content>
                                {genreCollection.items.map((genre) => (
                                    <Listbox.Item item={genre} key={genre.value} >
                                        <Listbox.ItemText>{genre.label}</Listbox.ItemText>
                                        <Listbox.ItemIndicator />
                                    </Listbox.Item>
                                ))}
                                </Listbox.Content>
                            </Listbox.Root>
                        </Box>
                    )} 
                    {currentItem && currentItem.value === 'cover' && (
                        <VStack>
                            {!coverImage && currentCoverImage && (
                                <VStack w={"300px"}>
                                    <Text fontSize="sm" fontWeight="bold">Current Cover:</Text>
                                    <Image 
                                        src={currentCoverImage} 
                                        alt="Current cover" 
                                        w={"100%"}
                                        h="100%"
                                        objectFit="cover"
                                        border="1px solid"
                                        borderColor="gray.200"
                                        rounded="md"
                                    />
                                </VStack>
                            )} 
                            <VStack gap={2}>
                                <FileUpload.Root
                                    // maxW="md"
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

                            <Checkbox.Root
                                checked={formBookUpdate.is_full_cover}
                                onCheckedChange={handleFullCoverChange}
                            >
                                <Checkbox.HiddenInput />
                                <Checkbox.Control />
                                <Checkbox.Label>Is Cover Image</Checkbox.Label>
                            </Checkbox.Root>
                            </VStack>   
                        </VStack>
                    )} 
                    {currentItem && currentItem.value === 'description' && (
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
                    )}
                    {currentItem && currentItem.value === 'content' && (
                        <RichTexteditor ref={editorRef} content={formBookUpdate.content} /> 
                
                    )} 
                </Box>
            </Flex>
        </Box>
    )
}

export default UpdatingBook