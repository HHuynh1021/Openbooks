import { useState } from 'react'
import usePublicBook from '../Hooks/usePublicBook'
import { useParams } from 'react-router-dom'
import {
  Box, Heading, Spinner, Center, Text, HStack, Input, VStack,
  ColorPicker, Portal, parseColor,
  Field,
  Button,
  createListCollection,
  Select,
  IconButton,
  useSelectContext
} from '@chakra-ui/react'
import DisplayContent from '../Chakraeditor/DisplayContent'
import { CiTextAlignLeft, CiTextAlignRight, CiTextAlignCenter, CiTextAlignJustify } from "react-icons/ci";

interface BookProp {
  id: string
  author_name: string
  slug: string
  title: string
  content?: string
  cover_image: string
}

interface textAlignProp {
  label: string
  value: string
  icon: React.ReactNode
}

const getTextColorDefault = () => {
  return localStorage.getItem("text-color-default") ?? "#000000"
}
const getBackgroundDefault = () => {
  return localStorage.getItem("background-color-default") ?? "#efe0ca"
}
const getFontFamilyDefault = () => {
  return localStorage.getItem("fontfamily-default") ?? "SemiBold"
}
const getTextAlignDefault = () => {
  return localStorage.getItem("textalign-default") ?? "justify"
}
const getFontSizeDefault = () => {
  return Number(localStorage.getItem("fontsize-default") ?? 25)
}

const SelectTrigger = () => {
  const select = useSelectContext()
  const items = select.selectedItems as textAlignProp[]
  return (
    <IconButton
      px="2"
      variant="outline"
      size="sm"
      {...select.getTriggerProps()}
    >
      {select.hasSelectedItems ? items[0]?.icon : <CiTextAlignJustify />}
    </IconButton>
  )
}

const Bookdisplay = () => {
  const { books, loading } = usePublicBook()
  const { bookslug, bookId } = useParams()
  const [fontSize, setFontSize] = useState<number>(getFontSizeDefault())
  const [textColor, setTextColor] = useState(parseColor(getTextColorDefault()))
  const [background, setBackground] = useState(parseColor(getBackgroundDefault()))
  const [fontFamily, setFontFamily] = useState<string>(getFontFamilyDefault())
  const [textAlign, setTextAlign] = useState<string>(getTextAlignDefault())

  const saveDefault = () => {
    localStorage.setItem("text-color-default", textColor.toString("hex"))
    localStorage.setItem("background-color-default", background.toString("hex"))
    localStorage.setItem("fontsize-default", fontSize.toString())
    localStorage.setItem("fontfamily-default", fontFamily)
    localStorage.setItem("textalign-default", textAlign)
    alert("✅ Defaults saved!");
  }

  if (loading) {
    return (
      <VStack h="80vh" colorPalette="teal">
        <Spinner size="xl" color="orange.400" animationDuration="0.8s" />
        <Text color="teal.600">Loading...</Text>
      </VStack>
    )
  }

  const filtered: BookProp[] = books?.filter(
    (b: BookProp) => b.id === bookId && b.slug === bookslug
  ) ?? []

  if (!filtered.length) {
    return (
      <Center h="80vh">
        <Text color="gray.500" fontSize="lg">Book not found.</Text>
      </Center>
    )
  }

  const handleFontSizeChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = Number(e.target.value)
    if (!isNaN(value) && value > 0) setFontSize(value)
  }

  const textColorHex = textColor.toString("hex")
  const backgroundHex = background.toString("hex")

  const fontFamilyGroup = createListCollection({
  items: [
    { label: "SemiBold", value: "SemiBold" },
    { label: "Arial", value: "Arial, sans-serif" },
    { label: "Verdana", value: "Verdana, sans-serif" },
    { label: "Tahoma", value: "Tahoma, sans-serif" },
    { label: "Trebuchet MS", value: "'Trebuchet MS', sans-serif" },
    { label: "Times New Roman", value: "'Times New Roman', serif" },
    { label: "Georgia", value: "Georgia, serif" },
    { label: "Garamond", value: "Garamond, serif" },
    { label: "Courier New", value: "'Courier New', monospace" },
    { label: "Brush Script MT", value: "'Brush Script MT', cursive" },
  ]
})

const textAlignGroup = createListCollection({
  items: [
    { label: "Left", value: "left", icon: <CiTextAlignLeft/> },
    { label: "Right", value: "right", icon: <CiTextAlignRight /> },
    { label: "Center", value: "center", icon: <CiTextAlignCenter /> },
    { label: "Justify", value: "justify", icon: <CiTextAlignJustify /> },
  ],
})

  return (
    <Box>
      {filtered.map((b: BookProp) => (
        <Box key={b.id}>
          <Box shadow="3px 3px 15px 5px #966919" p="10px" mb="20px" rounded="5px">
            
            <HStack gap={'20px'} justifyContent={"space-between"}>
              <Box>
                <Heading
                  textAlign="center"
                  fontFamily="SemiBold"
                  fontWeight="bold"
                  fontSize="20px"
                  textTransform="uppercase"
                  maxW={"400px"}
                  truncate
                >
                  {b.title}
                </Heading>
              </Box>
              <HStack gap={"10px"} fontWeight={"medium"} color={"blue"}>
                <Box shadow={"sm"} p={"5px"} rounded={"5px"}>
                  <Field.Root>
                      <HStack>
                        <Field.Label>Font Size</Field.Label>
                        <Input
                          type="number"
                          value={fontSize}
                          onChange={handleFontSizeChange}
                          w={"70px"}
                        />
                      </HStack>
                  </Field.Root>
                </Box>
                <Box shadow={"sm"} p={"5px"} rounded={"5px"}>
                  <Select.Root collection={fontFamilyGroup} size={"sm"}
                    value={[fontFamily]} onValueChange={(e) => setFontFamily(e.value[0])}>
                    <HStack>
                      <Select.HiddenSelect />
                      {/* <Select.Label>Font-Family</Select.Label> */}
                      <Select.Control w={"100px"}>
                        <Select.Trigger>
                          <Select.ValueText placeholder="SemiBold"/>
                        </Select.Trigger>
                        <Select.IndicatorGroup>
                          <Select.Indicator />
                        </Select.IndicatorGroup>
                      </Select.Control>
                      <Portal>
                        <Select.Positioner>
                          <Select.Content w={"170px"}>
                            {fontFamilyGroup.items.map((font) => (
                              <Select.Item item={font} key={font.value}>
                                {font.label}
                                <Select.ItemIndicator />
                              </Select.Item>
                            ))}
                          </Select.Content>
                        </Select.Positioner>
                      </Portal>
                    </HStack>
                  </Select.Root>
                </Box>
                <Box shadow={"sm"} p={"5px"} rounded={"5px"}>
                  <Select.Root
                    positioning={{ sameWidth: false }}
                    collection={textAlignGroup}
                    size="sm"
                    defaultValue={["justify"]}
                    value={[textAlign]}
                    onValueChange={(e) => setTextAlign(e.value[0])}
                  >
                    <Select.HiddenSelect />
                    <HStack>
                      <Select.Label>Text-Align</Select.Label>
                      <Select.Control>
                        <SelectTrigger/>
                          {/* <Select.ValueText placeholder="justify"/> */}
                      </Select.Control>
                      <Portal>
                        <Select.Positioner>
                          <Select.Content minW="32">
                            {textAlignGroup.items.map((align) => (
                              <Select.Item item={align} key={align.value}>
                                <HStack>
                                  {align.icon}
                                  {align.label}
                                </HStack>
                                <Select.ItemIndicator />
                              </Select.Item>
                            ))}
                          </Select.Content>
                        </Select.Positioner>
                      </Portal>
                    </HStack>
                  </Select.Root>
                </Box>
                <Box shadow={"sm"} p={"5px"} rounded={"5px"}>
                  <ColorPicker.Root
                    value={textColor}
                    format="hsla"
                    onValueChange={(e) => setTextColor(e.value)}
                  >
                    <ColorPicker.HiddenInput />
                    <HStack>
                      <ColorPicker.Label color={"blue"}>Text Color</ColorPicker.Label>
                      <ColorPicker.Control>
                        {/* <ColorPicker.Input /> */}
                        <ColorPicker.Trigger />
                      </ColorPicker.Control>
                      <Portal>
                        <ColorPicker.Positioner>
                          <ColorPicker.Content>
                            <ColorPicker.Area />
                            <HStack>
                              <ColorPicker.EyeDropper size="xs" variant="outline" />
                              <ColorPicker.Sliders />
                            </HStack>
                          </ColorPicker.Content>
                        </ColorPicker.Positioner>
                      </Portal>
                    </HStack>
                  </ColorPicker.Root>
                </Box>
                <Box shadow={"sm"} p={"5px"} rounded={"5px"}>
                  <ColorPicker.Root
                    value={background}
                    format="hsla"
                    onValueChange={(e) => setBackground(e.value)}>
                    <ColorPicker.HiddenInput />
                    <HStack>
                      <ColorPicker.Label color={"blue"}>Background</ColorPicker.Label>
                      <ColorPicker.Control>
                        {/* <ColorPicker.Input /> */}
                        <ColorPicker.Trigger />
                      </ColorPicker.Control>
                      <Portal>
                        <ColorPicker.Positioner>
                          <ColorPicker.Content>
                            <ColorPicker.Area />
                            <HStack>
                              <ColorPicker.EyeDropper size="xs" variant="outline" />
                              <ColorPicker.Sliders />
                            </HStack>
                          </ColorPicker.Content>
                        </ColorPicker.Positioner>
                      </Portal>
                    </HStack>
                  </ColorPicker.Root>
                </Box>
                <Button onClick={saveDefault}>set default</Button>
              </HStack>
              
            </HStack>
          </Box>

          <Box shadow="3px 3px 15px 5px #0f0e0b" rounded="5px">
            <DisplayContent
              content={b.content}
              fontsize={fontSize}
              textColor={textColorHex}
              background={backgroundHex}
              fontFamily={fontFamily}
              textAlign={textAlign}
            />
          </Box>
        </Box>
      ))}
    </Box>
  )
}

export default Bookdisplay