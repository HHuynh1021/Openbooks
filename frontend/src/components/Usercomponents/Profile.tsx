import { useEffect, useState } from 'react'
import { Avatar, Box, Button, Field, HStack, Image, Input, Text, Textarea, VStack } from "@chakra-ui/react"
import useProfile from '../Hooks/useProfile';
import api from '@/services/api';


const Profile = () => {
    const { profile, loading, refetch } = useProfile()
    const [username, setUserName] = useState<string>("")
    const [firstName, setFirstName] = useState<string>("")
    const [lastName, setLastName] = useState<string>("")
    const [bio, setBio] = useState<string>("")
    const [avatarFile, setAvatarFile] = useState<File | null>(null)
    const [isEdit, setIsEdit] = useState(false)

    useEffect(() => {
        if(profile){
            setUserName(profile.username);
            setFirstName(profile.first_name);
            setLastName(profile.last_name);
            setBio(profile.profile?.bio?? "");
        }

    },[profile])


    const handleCancel = () => {
        if (profile) {
            setUserName(profile.username);
            setFirstName(profile.first_name);
            setLastName(profile.last_name);
            setBio(profile.profile?.bio ?? "");
            setAvatarFile(null);
        }
        setIsEdit(false)
    }

    const updateProfile = async () => {
        const formData = new FormData()
        formData.append('username', username)
        formData.append('last_name', lastName)
        formData.append('first_name', firstName)
        formData.append('profile.bio', bio)
        if (avatarFile) {
            formData.append('profile.avatar', avatarFile)
        }
        
        try {
            await api.patch("profile/", formData, {
                headers: { 'Content-Type': 'multipart/form-data' }
            })
            await refetch()
            setIsEdit(false)
            setAvatarFile(null)
        } catch (err: any) {
            console.error("error", err.response?.data || err.message)
        }
    }

    return (
        <Box w={"100%"}>
            {loading && <Text>Loading...</Text>}
            {profile && (
                <Box>
                    <Field.Root>
                        <Field.Label>Avatar</Field.Label>
                        <HStack gap={"20px"} >
                            <Avatar.Root size={"xl"} border={"1px solid"}>
                                <Avatar.Fallback name='avatar'/>
                                {profile.profile?.avatar && <Avatar.Image src={profile.profile.avatar}/>}
                            </Avatar.Root>
                            <Input
                                type='file'
                                accept='image/*'
                                display={isEdit ? 'block' : 'none'}
                                onChange={(e) => setAvatarFile(e.target.files?.[0] || null)}
                            />
                        </HStack>
                    </Field.Root>
                    <VStack gap={"20px"}>
                        <Field.Root>                        
                            <Field.Label>User Name</Field.Label>
                            <Input
                                name='username'
                                value={username || ""}
                                onChange={(e) => setUserName(e.target.value)}
                                readOnly={!isEdit}
                            />
                            
                        </Field.Root>
                        
                        
                        <Field.Root>
                            <Field.Label>First Name</Field.Label>
                            <Input
                                name='firstName'
                                value={firstName || ""}
                                onChange={(e) => setFirstName(e.target.value)}
                                readOnly={!isEdit}
                            />
                        </Field.Root>
                        <Field.Root>
                            <Field.Label>Last Name</Field.Label>
                            <Input
                                name='lastName'
                                value={lastName || ""}
                                onChange={(e) => setLastName(e.target.value)}
                                readOnly={!isEdit}
                                placeholder='Last Name'
                            />
                        </Field.Root>
                        <Field.Root>
                            <Field.Label>Bio</Field.Label>
                            <Textarea
                                name='bio'
                                value={bio || ""}
                                onChange={(e) => setBio(e.target.value)}
                                readOnly={!isEdit}
                                placeholder='Write something about you here'
                            />
                        </Field.Root>
                    </VStack >
                    <HStack gap={"20px"} justifyContent={"flex-end"} mt={"20px"}>
                        <Button onClick={isEdit ? updateProfile : () => setIsEdit(true)}>
                            {isEdit ? "Save" : "Update Profile"}
                        </Button>
                        {isEdit && (
                            <Button onClick={handleCancel}>Cancel</Button>
                        )}
                    </HStack>
                </Box>
            )}
        </Box>
    )
}

export default Profile