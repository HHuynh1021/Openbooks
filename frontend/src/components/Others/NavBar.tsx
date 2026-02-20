import { Avatar, Box, Button, Container, HStack, IconButton, Menu, Portal, Text } from '@chakra-ui/react'
import { Link, NavLink, useNavigate } from 'react-router-dom'
import { LuMoon, LuSun } from "react-icons/lu"
import useProfile from '../Hooks/useProfile'

import useUser from '../Hooks/useUser'

interface userProp {
    username: string;
    email: string;
    first_name: string;
    last_name: string;
}

const NavBar = () => {
    const { profile, loading, refetch } = useProfile()
    const navigate = useNavigate()
    const { user, Logout } = useUser()
    const profile_data = profile?.profile
    return (
        <Box mt={"5px"}>
            <HStack gap={"20px"} justifyContent={"space-between"} mb={{md: "20px", base: "10px"}}
                shadow={"3px 3px 15px 5px #966919"} px={"30px"} py={"10px"} rounded={"5px"}
                fontSize={{base: "12px", md: "22px"}} fontWeight={"bold"} 
                bgImage={"url(/bg-wood-2.png)"} bgSize={"cover"} bgRepeat={"no-repeat"}
            >
                <HStack w={"50%"} gap={"20px"} justifyContent={"space-between"}>
                    {user && (
                        <>
                        <NavLink to={"home"}>Home</NavLink>
                        <NavLink to={"reading-books"}>Libray</NavLink>
                        <NavLink to={"my-books"}>My Books</NavLink>
                        <NavLink to={"my-favourite-books"}>Favourite Books</NavLink>
                        </>
                    )}
                </HStack>
                <Box>
                    {user ? (
                        <Menu.Root gap={3} justifyContent={"flex-end"}>
                            <Menu.Trigger asChild>
                                <Button variant={"outline"} border={"1px solid"} fontSize={"24px"}>|||</Button>
                            </Menu.Trigger>
                            <Portal>
                                <Menu.Positioner>
                                    <Menu.Content>
                                        <Menu.Item value='avatar' justifyContent={"center"}>
                                            <Avatar.Root>
                                                <Avatar.Image src={profile_data?.avatar}/>
                                            </Avatar.Root>
                                        </Menu.Item>
                                        {/* <Menu.Item value='username'>
                                            <Text fontSize={{base: "14px", md: "16px"}} fontWeight="bold" 
                                                textTransform={"capitalize"}>
                                                    {Array.isArray(user) ? user[0]?.username : user.username}
                                            </Text>
                                        </Menu.Item> */}
                                        <Menu.Item value='profile'>
                                            <Link to={"profile"}>Profile</Link>
                                        </Menu.Item>
                                        <Menu.Item value='logout'>
                                            <Button size="sm" variant="outline" onClick={Logout}>Logout</Button>
                                        </Menu.Item>
                                    </Menu.Content>
                                </Menu.Positioner>
                            </Portal>
                        </Menu.Root>
                    ) : (
                        <Button size="sm" variant="solid" onClick={() => navigate('/login')}>Login</Button>
                    )}
                </Box>
            </HStack>
        </Box>
        )
}

export default NavBar