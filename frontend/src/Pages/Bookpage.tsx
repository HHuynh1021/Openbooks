import { useState } from "react"
import { Box, Heading, HStack, Image, Input, InputGroup, Kbd, RatingGroup, Text, VStack, Wrap } from '@chakra-ui/react'
import { LuSearch } from "react-icons/lu"
import usePublicBook from "@/components/Hooks/usePublicBook"
import { useNavigate, useParams } from "react-router-dom"
import { Tooltip } from "@/components/ui/tooltip"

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
const Bookpage = () => {
  const navigate = useNavigate()
  const { books, loading } = usePublicBook()
  const [genreId, setGenreId] = useState<string>("")
  const [authorName, setAuthorName] = useState<string>("")


  const genreOptions = Array.from(
    new Map(
      books.flatMap((book: BookProp) => (book.genre || []).map((g: GenreProp) => [g.id, g]),
      ),
    ).values(),
  )

  let filter_book = books
  if (genreId) {
    filter_book = filter_book.filter((b: BookProp) =>
      (b.genre || []).some((g: GenreProp) => g.id === genreId),
    )
  }
  if (authorName) {
    filter_book = filter_book.filter((b: BookProp) => b.author_name === authorName)
  }

  const handleBookClick = (bookId, bookslug) => {
    navigate(`/library/book-details/${bookId}/${bookslug}`)
  }
  return (
    <Box>
      <HStack mb={"20px"}>
        <Box border={"1px solid"} p={"5px"} rounded={"5px"}>
          <select
            value={genreId}
            onChange={(e) => setGenreId(e.target.value)}
          >
            <option value="">All genres</option>
            {genreOptions.map((g: GenreProp) => (
              <option key={g.id} value={g.id}>
                {g.name}
              </option>
            ))}
          </select>
        </Box>
        <Box border={"1px solid"} p={"5px"} rounded={"5px"}>
          <select
            value={authorName}
            onChange={(e) => setAuthorName(e.target.value)}
          >
            <option value="">All authors</option>
            {Array.from(new Set(filter_book.map((b: BookProp) => b.author_name))).map(
              (name) => (
                <option key={name} value={name}>
                  {name}
                </option>
              ),
            )}
          </select>
        </Box>
        <Box>
          <InputGroup startElement={<LuSearch/>} endElement={<Kbd>⌘K</Kbd>}>
            <Input placeholder="Search your favourite books" p={"5px"}/>
          </InputGroup>
        </Box>
      </HStack>
      {loading ? (
        <Text>Loading...</Text>
      ):(
        <Wrap>
          {filter_book.length > 0 && filter_book.map((book: BookProp) => (
            <Box key={book.id} 
              onClick={() => handleBookClick(book.id, book.slug)} cursor={"pointer"}>
                <VStack>
                  <Box>
                    {book.cover_image ? (
                      book.is_full_cover ? (
                        <Box w={"120px"} h={"140px"} rounded={"5px"}>
                          <Image src={book.cover_image} w={"100%"} h={"100%"}/>
                        </Box>
                      ):(
                        <VStack border={"0.5px solid"} w={"140px"} h={"160px"} p={"5px"} 
                          rounded={"5px"} justifyContent={"space-between"} bgImage={`url(${book.cover_image})`}>
                          <Heading fontSize={'16px'} textAlign={"center"} bg={"whiteAlpha.500"} px={"3px"}>{book.title}</Heading>
                          <Box w={"100%"}>
                            <Text textTransform={"uppercase"} textAlign={"center"} bg={"whiteAlpha.500"} 
                              px={"3px"} fontWeight={"bold"}>{book.author_name}</Text>
                          </Box>
                        </VStack>
                      )
                    ):(<VStack border={"0.5px solid"} w={"140px"} h={"160px"} p={"5px"} 
                          rounded={"5px"} justifyContent={"space-between"} bg={"orange.400"}>
                          <Heading fontSize={'16px'} textAlign={"center"} bg={"whiteAlpha.500"} px={"3px"}>{book.title}</Heading>
                          <Box w={"100%"}>
                            <Text textTransform={"uppercase"} textAlign={"center"} bg={"whiteAlpha.500"} 
                              px={"3px"} fontWeight={"bold"}>{book.author_name}</Text>
                          </Box>
                        </VStack>)}
                  </Box>
                  <HStack>
                        <RatingGroup.Root count={5} readOnly
                            defaultValue={book.average_rating} colorPalette={"orange"}
                            size={"sm"} >
                            <RatingGroup.HiddenInput />
                            <RatingGroup.Control />
                        </RatingGroup.Root>
                        <Text>({book.rating_count})</Text>
                  </HStack>
                </VStack>
            </Box>
            
          ))}
        </Wrap>
      )}

    </Box>
  )
}

export default Bookpage