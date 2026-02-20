import {useState, useEffect} from 'react'
import { Box, Button, Heading, Image, Stack, Text, VStack, Wrap } from '@chakra-ui/react'
import usePublicBook from '../Hooks/usePublicBook'
import { useNavigate, useParams } from 'react-router-dom'

interface userProp {
    username: string;
    email: string;
    first_name: string;
    last_name: string;
}
interface GenreProp {
    id: string;
    name: string;
    slug: string;
    description: string;
}

interface BookProp {
    id: string
    author_name: string;
    slug: string;
    title: string;
    content: string;
    genre: GenreProp[]
    cover_image: string;
    is_full_cover: boolean;
    isPublic: boolean
    is_published: boolean
    updated_at: string;
    description: string;
}
const Bookdetails = () => {
    const navigate = useNavigate()
    const { books, loading } = usePublicBook()
    const { bookId, bookslug } = useParams()


  return (
    <Box mx={"auto"}>
        {books && books
            .filter((b: BookProp) => b.id === bookId && b.slug === bookslug)
            .map((book: BookProp) => (
            <Stack direction={{base: "column", md: "row"}}>
                <Box key={book.id} w={{base: "100%",md: "30%"}}
                    h={"500px"} rounded={"5px"} cursor={"pointer"}>
                    {book.cover_image ? (
                        book.is_full_cover ? (
                            <Image src={book.cover_image} w={"100%"} h={"100%"}/>
                        ):(
                            <VStack border={"0.5px solid"} p={"5px"} w={"100%"} h={"100%"}
                                rounded={"5px"} justifyContent={"space-between"} 
                                bgImage={`url(${book.cover_image})`}
                            >
                                <Heading fontSize={'16px'} textAlign={"center"} bg={"whiteAlpha.500"} px={"3px"}
                                >
                                    {book.title}
                                </Heading>
                                <Box w={"100%"}>
                                    <Text textTransform={"uppercase"} textAlign={"center"} bg={"whiteAlpha.500"} 
                                    px={"3px"} fontWeight={"bold"}>{book.author_name}</Text>
                                </Box>
                            </VStack>
                        )
                    ):(
                    <VStack border={"0.5px solid"} p={"5px"} w={"100%"} h={"100%"}
                        rounded={"5px"} justifyContent={"space-between"} bg={"orange.400"}>
                        <Heading fontSize={'16px'} textAlign={"center"} bg={"whiteAlpha.500"} px={"3px"}>{book.title}</Heading>
                        <Box >
                            <Text textTransform={"uppercase"} textAlign={"center"} bg={"whiteAlpha.500"} 
                            px={"3px"} fontWeight={"bold"}>{book.author_name}</Text>
                        </Box>
                    </VStack>)}
                </Box>
                    
                <Stack shadow={"sm"} p={"15px"} flexBasis={"50%"}>
                    <Heading>Description:</Heading>
                    <Text>Author: {book.author_name}</Text>
                    <Text>{book.description}</Text>
                </Stack>
            </Stack>
            
        ))}
        <Button>Read Book</Button>
    </Box>
  )
}

export default Bookdetails