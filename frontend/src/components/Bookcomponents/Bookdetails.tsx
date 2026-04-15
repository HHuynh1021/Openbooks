import { Box, Button, Heading, HStack, Image, RatingGroup, Spinner, Stack, Text, VStack } from '@chakra-ui/react'
import usePublicBook from '../Hooks/usePublicBook'
import { useNavigate, useParams } from 'react-router'
import formatDate from '../Others/formatDate'
import { Prose } from '../ui/prose';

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
    average_rating: number;
    rating_count: number;
}

interface RatingProp {
    rating: number;
}
const Bookdetails = () => {
    const navigate = useNavigate()
    const { books, loading } = usePublicBook()
    const { bookId, bookslug } = useParams()

    const handleDisplayBook = (bookId, bookslug) => {
        navigate(`/library/reading-book/${bookId}/${bookslug}`)
    }
  return (
    <Box>
        {loading ? (
            <Spinner size={"lg"} color={"teal.500"}/>
        ):(
            <Box mx={"auto"}>
            {books && books
                .filter((b: BookProp) => b.id === bookId && b.slug === bookslug)
                .map((book: BookProp) => (
                <Stack key={book.id} direction={{base: "column", md: "row"}}>
                    <VStack w={"30%"} shadow={"sm"} p={"15px"} rounded={"5px"}>
                        <Box w={'100%'} h={"400px"} rounded={"5px"}>
                            {book.cover_image ? (
                                book.is_full_cover ? (
                                    <Image src={book.cover_image} w={"100%"} h={"400px"}/>
                                ):(
                                    <VStack border={"0.5px solid"} p={"5px"} w={"100%"} h={"400px"}
                                        rounded={"5px"} justifyContent={"space-between"} 
                                        bgImage={`url(${book.cover_image})`} bgSize={"cover"}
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
                            <VStack border={"0.5px solid"} p={"5px"} w={"100%"} h={"400px"}
                                rounded={"5px"} justifyContent={"space-between"} bg={"orange.400"}>
                                <Heading fontSize={'16px'} textAlign={"center"} bg={"whiteAlpha.500"} px={"3px"}>{book.title}</Heading>
                                <Box >
                                    <Text textTransform={"uppercase"} textAlign={"center"} bg={"whiteAlpha.500"} 
                                    px={"3px"} fontWeight={"bold"}>{book.author_name}</Text>
                                </Box>
                            </VStack>)}
                        </Box>
                        <Button onClick={() => handleDisplayBook(book.id, book.slug)}>Read Book</Button>
                    </VStack>
                        
                    <Stack shadow={"sm"} p={"15px"} flexBasis={"70%"}>
                        <Heading>{book.title}</Heading>
                        <Text>Author: {book.author_name}</Text>
                        <Text>Updated at: <strong>{formatDate(book.updated_at)}</strong></Text>                        
                        <HStack>
                            <RatingGroup.Root count={5} readOnly
                                defaultValue={book.average_rating} colorPalette={"orange"}
                                size={"sm"} >
                                <RatingGroup.HiddenInput />
                                <RatingGroup.Control />
                            </RatingGroup.Root>
                            <Text>({book.rating_count})</Text>
                        </HStack>
                        <Text textDecoration={"underline"} fontWeight={"bold"}>Description:</Text>
                        <Text textAlign={"justify"}>{book.description}</Text>
                        {/* <Prose dangerouslySetInnerHTML={{ __html: book.description }} /> */}
                    </Stack>
                </Stack>
            ))}
            
        </Box>
        )}
    </Box>
  )
}

export default Bookdetails