import {useEffect, useState, useRef} from 'react'
import { Box, Button, Field, FileUpload, Heading, Input, Textarea, Icon, 
    Center, HStack, Checkbox, Wrap, Text, Splitter, VStack, Stack, } from '@chakra-ui/react'
import api from '@/services/api';
import { useNavigate } from 'react-router'
import { LuUpload } from 'react-icons/lu';
import useGenre from '../Hooks/useGenre';
import RichTexteditor from '../Chakraeditor/Richtexteditor';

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

const CreatingBook = () => {
    const { genres, isLoading } = useGenre()
    const [user, setUser] = useState(null)
    const [coverImage, setCoverImage] = useState(null)
    const [selectedGenres, setSelectedGenres] = useState<string[]>([])
    // const [isPublished, setIsPublished] = useState<boolean>(false)
    const navigate = useNavigate()
    const editorRef = useRef<{ getHTML: () => string; getContent: () => any }>(null)
    
    const [formData, setFormData] = useState({
        author: "",
        title: "",
        content: "",
        description: "",
        is_full_cover: false,
        is_published: false,
    });

    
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
            setFormData((prev) => ({ ...prev, author: user.id }));
        }
    }, [user]);
    
    const handleChange = (e) => {
        const { name, value } = e.target;
        setFormData((prev) => ({
            ...prev,
            [name]: value,
        }));
    };
    
    const handleGenreToggle = (id) => {
        
        setSelectedGenres(prev => {
            const isSelected = prev.includes(id);
            const newSelection = isSelected 
                ? prev.filter(gid => gid !== id)
                : [...prev, id];
            
            return newSelection;
        });
    };
    
    const handleFileChange = (details) => {
    console.log("📁 File change event:", details);
    console.log("📁 Accepted files:", details.acceptedFiles);
    
    if (details.acceptedFiles && details.acceptedFiles.length > 0) {
        const file = details.acceptedFiles[0];  // Changed from details.files
        console.log("📁 Setting cover image:", file);
        setCoverImage(file);
    }
};
    
    const handleFullCoverChange = (details) => {
        setFormData((prev) => ({
            ...prev,
            is_full_cover: details.checked,
        }));
    };
    const handleIsPublishedChange = (details) => {
        setFormData((prev) => ({
            ...prev,
            is_published: details.checked,
        }));
    };
    
    const handleCreatingBook = async (e) => {
        e.preventDefault();
        
        if (!user?.id) {
            alert("Please wait for authentication to load");
            return;
        }
        
        if (selectedGenres.length === 0) {
            alert("Please select at least one genre");
            return;
        }

        // Get editor content
        const editorContent = editorRef.current?.getHTML?.() || ''
        
        const data = new FormData()
        data.append("author", formData.author)
        data.append("title", formData.title)
        data.append("content", editorContent)
        data.append("description", formData.description)
        
        selectedGenres.forEach((genre: GenreProp) => {
            data.append("genre", genre)
        })
        
        data.append("is_full_cover", formData.is_full_cover)
        data.append("is_published",formData.is_published)
        
        if (coverImage) {
            data.append("cover_image", coverImage);
        }
        
        console.log("📤 Submitting with genres:", selectedGenres);
        
        const url = "books/create/"
        try {
            await api.post(url, data, {
                headers: {
                    'Content-Type': 'multipart/form-data'
                }
            })
            alert("Created Book successfully")
            
            setFormData({
                author: user?.id || "",
                title: "",
                content: "",
                description: "",
                is_full_cover: false,
                is_published: false,
            })
            setSelectedGenres([])
            setCoverImage(null)

            navigate("/library/my-books")

        } catch(err) {
            console.error("❌ Error:", err)
            console.error("Response:", err.response?.data)
            alert(`Error: ${err.response?.data?.detail || "Failed to create book"}`)
        }
    }
    
    return (
        <Box w={"100%"} mx={"auto"} py={"10px"}>
            <Box>
                <HStack justifyContent={"space-between"} shadow={"1px 1px 15px 5px #D68709"} 
                    rounded={"5px"} mb={"10px"} p={"10px"}>
                    <Heading color={"blue"} fontSize={{base: "12px", md: "18px"}}>Create a New Book</Heading>
                    <HStack gap={"30px"}>
                        <Box border={"0.5px solid red"} p={"10px"} rounded={"3px"} fontSize={{base: "12px", md: "18px"}}>
                            <Checkbox.Root
                                checked={formData.is_published}
                                onCheckedChange={handleIsPublishedChange}
                            >
                                <Checkbox.HiddenInput />
                                <Checkbox.Control border={"1px solid blue"}/>
                                <Checkbox.Label color={"blue"} fontWeight={"bold"}>Is Published</Checkbox.Label>
                            </Checkbox.Root>
                        </Box>
                        <Button
                            variant={"outline"}
                            bg={"green.200"}
                            color={"blue"} fontWeight={"bold"} 
                            type='submit' 
                            colorScheme="blue" 
                            disabled={selectedGenres.length === 0}
                            onClick={handleCreatingBook}
                        >
                            Save
                        </Button>
                    </HStack>
                </HStack>
                <Box shadow={"1px 1px 15px 5px #D68709"} rounded={"5px"}>
                    <Splitter.Root 
                        panels={[{id: "a", minSize: 3}, {id: 'b', minSize: 3}]}
                        defaultSize={[30, 70]} >
                        <Splitter.Panel id='a'>
                            <Stack p={"10px"} gap={"10px"} overflowY={"auto"} h={"100vh"} minHeight={"90vh"}>
                                <Field.Root required mb={4}>
                                    <HStack justifyContent={"space-between"} w={'100%'}>
                                        <Field.Label>
                                            Title <Field.RequiredIndicator />
                                        </Field.Label>
                                        <Input
                                            type='text'
                                            name="title"
                                            value={formData.title}
                                            onChange={handleChange}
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
                                            genres.map((genre: GenreProp) => {
                                                const genreId = genre.id;
                                                const isChecked = selectedGenres.includes(genreId);
                                                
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
                                                        onClick={() => handleGenreToggle(genreId)}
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
                                <HStack mt={6} gap={4} flexWrap="wrap">
                                    <FileUpload.Root
                                        maxW="md"
                                        alignItems="stretch"
                                        maxFiles={1}
                                        accept="image/*"
                                        onFileChange={handleFileChange}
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
                                    
                                    <Checkbox.Root
                                        checked={formData.is_full_cover}
                                        onCheckedChange={handleFullCoverChange}
                                    >
                                        <Checkbox.HiddenInput />
                                        <Checkbox.Control />
                                        <Checkbox.Label>Is Cover Page</Checkbox.Label>
                                    </Checkbox.Root>
                                </HStack>
                                <Field.Root mb={4}>
                                    <Field.Label>Description</Field.Label>
                                    <Textarea
                                        autoresize
                                        name="description"
                                        value={formData.description}
                                        onChange={handleChange}
                                        placeholder='Describe your book'
                                        minH="100px"
                                    />
                                </Field.Root>
                            </Stack>
                        </Splitter.Panel>
                        
                        <Splitter.ResizeTrigger id='a:b'/>
                        
                        <Splitter.Panel id='b'>
                            <Box h={"80%"} p={"10px"}>
                                <RichTexteditor ref={editorRef} content={formData.content} />
                            </Box>
                        </Splitter.Panel>
    
                    </Splitter.Root>
                </Box>
            </Box>
            <Coll
        </Box>
    )
}

export default CreatingBook