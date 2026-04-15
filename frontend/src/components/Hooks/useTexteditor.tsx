import {
  Box,
  Button,
  Dialog,
  FileUpload,
  Flex,
  HStack,
  Icon,
  IconButton,
  Input,
  Portal,
  Switch,
  Tabs,
  Text,
  VStack,
  Menu,
  Popover,
  Separator,
} from "@chakra-ui/react"
import Heading from "@tiptap/extension-heading"
import { Plugin } from "@tiptap/pm/state"
import { Editor } from "@tiptap/react"
import { Avatar } from "@/components/ui/avatar"
import {
  Control,
  RichTextEditor,
  useRichTextEditorContext,
} from "@/components/ui/rich-text-editor"
import { Tooltip } from "@/components/ui/tooltip"
import { forwardRef, useEffect, useId, useRef, useState } from "react"

import { LuImage, LuLink } from "react-icons/lu"
import {
  LuChevronDown,
  LuCircleHelp,
  LuFileText,
  LuLock,
  LuMessageSquare,
  LuSearch,
  LuStar,
  LuUpload,
  LuVideo,
  LuArrowRight,
  LuCopy,
  LuDownload,
  LuFolder,
  LuPlus,
  LuSettings,
  LuUndo,
  LuRedo,
  LuScissors,
  LuClipboard,
  LuZoomIn,
  LuZoomOut,
  LuMaximize,
  LuTable,
  LuPenTool,
  LuBold,
  LuItalic,
  LuUnderline,
  LuSpellCheck,
  LuFileDigit,
  LuPuzzle,
  LuCode,
} from "react-icons/lu"

// Import libraries for docx handling
import * as mammoth from "mammoth"
import {
  Document,
  Packer,
  Paragraph,
  TextRun,
  HeadingLevel,
  AlignmentType,
  UnderlineType,
  LevelFormat,
} from "docx"
import api from "@/services/api"

export const LinkBubbleMenu = ({
  editor,
  position,
  onClose,
}: {
  editor: Editor
  position: { top: number; left: number }
  onClose: () => void
}) => {
  const [url, setUrl] = useState("")
  const [isEditing, setIsEditing] = useState(false)
  useEffect(() => {
    const attrs = editor.getAttributes("link")
    setUrl(attrs.href || "")
  }, [editor])
  const handleSave = () => {
    if (url.trim()) {
      const isValid = /^https?:\/\//i.test(url.trim())
      const finalUrl = isValid ? url.trim() : `https://${url.trim()}`
      editor
        .chain()
        .focus()
        .extendMarkRange("link")
        .setLink({ href: finalUrl })
        .run()
    }
    setIsEditing(false)
  }
  const handleRemove = () => {
    editor.chain().focus().unsetLink().run()
    onClose()
  }
  return (
    <Box
      position="fixed"
      top={`${position.top}px`}
      left={`${position.left}px`}
      transform="translateX(-50%)"
      bg="white"
      boxShadow="lg"
      borderRadius="md"
      borderWidth="1px"
      p={3}
      zIndex={1000}
      minW="280px"
    >
      {isEditing ? (
        <VStack gap={2} align="stretch">
          <Input
            size="sm"
            value={url}
            onChange={(e) => setUrl(e.target.value)}
            placeholder="Enter URL"
            autoFocus
            onKeyDown={(e) => {
              if (e.key === "Enter") handleSave()
              if (e.key === "Escape") setIsEditing(false)
            }}
          />
          <HStack justify="flex-end" gap={2}>
            <Button
              size="xs"
              variant="ghost"
              onClick={() => setIsEditing(false)}
            >
              Cancel
            </Button>
            <Button size="xs" colorPalette="blue" onClick={handleSave}>
              Save
            </Button>
          </HStack>
        </VStack>
      ) : (
        <VStack gap={2} align="stretch">
          <HStack justify="space-between">
            <Text
              fontSize="sm"
              lineClamp={1}
              truncate
              flex="1"
              color="blue.600"
            >
              {url}
            </Text>
          </HStack>
          <HStack gap={2}>
            <Button
              size="xs"
              variant="outline"
              onClick={() => setIsEditing(true)}
              flex="1"
            >
              Edit
            </Button>
            <Button
              size="xs"
              variant="outline"
              colorPalette="red"
              onClick={handleRemove}
              flex="1"
            >
              Remove
            </Button>
          </HStack>
        </VStack>
      )}
    </Box>
  )
}

export const GoogleDocsHeader = ({ editor }: { editor: Editor }) => {
  const [documentTitle, setDocumentTitle] = useState("Document Title")
  const [isEditingTitle, setIsEditingTitle] = useState(false)
  const [openFileDialog, setOpenFileDialog] = useState(false)
  const [zoom, setZoom] = useState(100)
  const [isFullscreen, setIsFullscreen] = useState(false)
  const [isProcessing, setIsProcessing] = useState(false)
  const fileInputRef = useRef<HTMLInputElement>(null)

  // Convert TipTap JSON to docx paragraphs
  const convertTipTapToDocx = (content: any): Paragraph[] => {
    const paragraphs: Paragraph[] = []

    const processNode = (node: any) => {
      if (node.type === "paragraph") {
        const textRuns: TextRun[] = []
        
        if (node.content) {
          node.content.forEach((child: any) => {
            if (child.type === "text") {
              const runOptions: any = {
                text: child.text,
              }

              if (child.marks) {
                child.marks.forEach((mark: any) => {
                  if (mark.type === "bold") runOptions.bold = true
                  if (mark.type === "italic") runOptions.italics = true
                  if (mark.type === "underline") runOptions.underline = { type: UnderlineType.SINGLE }
                  if (mark.type === "strike") runOptions.strike = true
                })
              }

              textRuns.push(new TextRun(runOptions))
            }
          })
        }

        paragraphs.push(
          new Paragraph({
            children: textRuns.length > 0 ? textRuns : [new TextRun("")],
            alignment: node.attrs?.textAlign === "center" ? AlignmentType.CENTER :
                      node.attrs?.textAlign === "right" ? AlignmentType.RIGHT :
                      AlignmentType.LEFT,
          })
        )
      } else if (node.type === "heading") {
        const textRuns: TextRun[] = []
        
        if (node.content) {
          node.content.forEach((child: any) => {
            if (child.type === "text") {
              const runOptions: any = {
                text: child.text,
              }

              if (child.marks) {
                child.marks.forEach((mark: any) => {
                  if (mark.type === "bold") runOptions.bold = true
                  if (mark.type === "italic") runOptions.italics = true
                  if (mark.type === "underline") runOptions.underline = { type: UnderlineType.SINGLE }
                })
              }

              textRuns.push(new TextRun(runOptions))
            }
          })
        }

        const headingLevel = node.attrs?.level === 1 ? HeadingLevel.HEADING_1 :
                            node.attrs?.level === 2 ? HeadingLevel.HEADING_2 :
                            node.attrs?.level === 3 ? HeadingLevel.HEADING_3 :
                            HeadingLevel.HEADING_1

        paragraphs.push(
          new Paragraph({
            heading: headingLevel,
            children: textRuns.length > 0 ? textRuns : [new TextRun("")],
          })
        )
      } else if (node.type === "bulletList" && node.content) {
        node.content.forEach((listItem: any) => {
          if (listItem.type === "listItem" && listItem.content) {
            listItem.content.forEach((para: any) => {
              if (para.content) {
                const textRuns: TextRun[] = []
                para.content.forEach((child: any) => {
                  if (child.type === "text") {
                    textRuns.push(new TextRun({ text: child.text }))
                  }
                })
                paragraphs.push(
                  new Paragraph({
                    children: textRuns,
                    bullet: { level: 0 },
                  })
                )
              }
            })
          }
        })
      } else if (node.type === "orderedList" && node.content) {
        node.content.forEach((listItem: any, index: number) => {
          if (listItem.type === "listItem" && listItem.content) {
            listItem.content.forEach((para: any) => {
              if (para.content) {
                const textRuns: TextRun[] = []
                para.content.forEach((child: any) => {
                  if (child.type === "text") {
                    textRuns.push(new TextRun({ text: child.text }))
                  }
                })
                paragraphs.push(
                  new Paragraph({
                    children: textRuns,
                    numbering: {
                      reference: "default-numbering",
                      level: 0,
                    },
                  })
                )
              }
            })
          }
        })
      }
    }

    if (content && Array.isArray(content)) {
      content.forEach(processNode)
    }

    return paragraphs
  }

  // Menu action handlers
  const handleMenuAction = (menuLabel: string, itemLabel: string) => {
    switch (menuLabel) {
      case "File":
        handleFileAction(itemLabel)
        break
      case "Edit":
        handleEditAction(itemLabel)
        break
      case "View":
        handleViewAction(itemLabel)
        break
      case "Insert":
        handleInsertAction(itemLabel)
        break
      case "Format":
        handleFormatAction(itemLabel)
        break
      case "Tools":
        handleToolsAction(itemLabel)
        break
      case "Extensions":
        handleExtensionsAction(itemLabel)
        break
      case "Help":
        handleHelpAction(itemLabel)
        break
    }
  }

  const handleFileAction = async (action: string) => {
    switch (action) {
      case "New":
        if (confirm("Create a new document? Current content will be lost.")) {
          editor.commands.setContent("")
          setDocumentTitle("Untitled Document")
        }
        break
      case "Open":
        setOpenFileDialog(true)
        break
      case "Make a copy": {
        const content = editor.getHTML()
        const newWindow = window.open()
        newWindow?.document.write(content)
        break
      }
      case "Download":
        await downloadDocx()
        break
    }
  }

  const handleEditAction = (action: string) => {
    switch (action) {
      case "Undo":
        editor.chain().focus().undo().run()
        break
      case "Redo":
        editor.chain().focus().redo().run()
        break
      case "Cut":
        document.execCommand("cut")
        break
      case "Copy":
        document.execCommand("copy")
        break
      case "Paste":
        document.execCommand("paste")
        break
    }
  }

  const handleViewAction = (action: string) => {
    switch (action) {
      case "Zoom in":
        setZoom((prev) => Math.min(prev + 10, 200))
        break
      case "Zoom out":
        setZoom((prev) => Math.max(prev - 10, 50))
        break
      case "Full screen":
        if (!isFullscreen) {
          document.documentElement.requestFullscreen()
        } else {
          document.exitFullscreen()
        }
        setIsFullscreen(!isFullscreen)
        break
    }
  }

  const handleInsertAction = (action: string) => {
    switch (action) {
      case "Image": {
        const imageButton = document.querySelector(
          '[aria-label="Insert Image"]'
        ) as HTMLButtonElement
        imageButton?.click()
        break
      }
      case "Table": {
        alert("Table insertion would require adding @tiptap/extension-table")
        break
      }
      case "Drawing": {
        alert("Drawing feature would require additional implementation")
        break
      }
    }
  }

  const handleFormatAction = (action: string) => {
    switch (action) {
      case "Bold":
        editor.chain().focus().toggleBold().run()
        break
      case "Italic":
        editor.chain().focus().toggleItalic().run()
        break
      case "Underline":
        editor.chain().focus().toggleUnderline().run()
        break
    }
  }

  const handleToolsAction = (action: string) => {
    switch (action) {
      case "Spelling":
        alert("Spell check would require integrating a spell-check library")
        break
      case "Word count": {
        const text = editor.getText()
        const wordCount = text.split(/\s+/).filter(Boolean).length
        const charCount = text.length
        alert(`Words: ${wordCount}\nCharacters: ${charCount}`)
        break
      }
    }
  }

  const handleExtensionsAction = (action: string) => {
    alert(`${action} feature would require additional implementation`)
  }

  const handleHelpAction = (action: string) => {
    switch (action) {
      case "Docs Help":
        window.open("https://support.google.com/docs", "_blank")
        break
      case "Keyboard shortcuts":
        alert(
          "Keyboard shortcuts:\n\nCtrl+B: Bold\nCtrl+I: Italic\nCtrl+U: Underline\nCtrl+Z: Undo\nCtrl+Y: Redo"
        )
        break
    }
  }

  // Download as .docx
  const downloadDocx = async () => {
    try {
      setIsProcessing(true)
      const content = editor.getJSON()
      const paragraphs = convertTipTapToDocx(content.content)

      const doc = new Document({
        numbering: {
          config: [
            {
              reference: "default-numbering",
              levels: [
                {
                  level: 0,
                  format: LevelFormat.DECIMAL,
                  text: "%1.",
                  alignment: AlignmentType.LEFT,
                  style: {
                    paragraph: {
                      indent: { left: 720, hanging: 360 },
                    },
                  },
                },
              ],
            },
          ],
        },
        sections: [
          {
            properties: {
              page: {
                size: {
                  width: 12240, // US Letter width in DXA
                  height: 15840, // US Letter height in DXA
                },
                margin: {
                  top: 1440,
                  right: 1440,
                  bottom: 1440,
                  left: 1440,
                },
              },
            },
            children: paragraphs,
          },
        ],
      })

      const blob = await Packer.toBlob(doc)
      const url = URL.createObjectURL(blob)
      const a = document.createElement("a")
      a.href = url
      a.download = `${documentTitle}.docx`
      a.click()
      URL.revokeObjectURL(url)
    } catch (error) {
      console.error("Error creating docx:", error)
      alert("Failed to create .docx file. Please try again.")
    } finally {
      setIsProcessing(false)
    }
  }

  // Handle file upload (HTML or .docx)
  const handleFileOpen = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0]
    if (!file) return

    try {
      setIsProcessing(true)
      const fileName = file.name.toLowerCase()

      if (fileName.endsWith(".docx")) {
        // Handle .docx file
        const arrayBuffer = await file.arrayBuffer()
        const result = await mammoth.convertToHtml({ arrayBuffer })
        editor.commands.setContent(result.value)
        setDocumentTitle(file.name.replace(/\.[^/.]+$/, ""))
      } else if (fileName.endsWith(".html") || fileName.endsWith(".txt")) {
        // Handle HTML/text file
        const reader = new FileReader()
        reader.onload = (e) => {
          const content = e.target?.result as string
          editor.commands.setContent(content)
          setDocumentTitle(file.name.replace(/\.[^/.]+$/, ""))
        }
        reader.readAsText(file)
      } else {
        alert("Please upload a .docx, .html, or .txt file")
      }
    } catch (error) {
      console.error("Error opening file:", error)
      alert("Failed to open file. Please try again.")
    } finally {
      setIsProcessing(false)
      setOpenFileDialog(false)
      // Reset file input
      if (fileInputRef.current) {
        fileInputRef.current.value = ""
      }
    }
  }

  return (
    <>
      <Flex px={4} py={2} alignItems="center" justifyContent="space-between">
        <HStack gap={3} align="flex-start">
          <Icon as={LuFileText} color="blue.500" boxSize={8} mt={1} />
          <VStack align="flex-start" gap={0}>
            <HStack gap={2}>
              {isEditingTitle ? (
                <Input
                  value={documentTitle}
                  onChange={(e) => setDocumentTitle(e.target.value)}
                  onBlur={() => setIsEditingTitle(false)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter") setIsEditingTitle(false)
                  }}
                  size="sm"
                  autoFocus
                  minW="200px"
                />
              ) : (
                <Text
                  fontSize="lg"
                  fontWeight="semibold"
                  onClick={() => setIsEditingTitle(true)}
                  cursor="pointer"
                  _hover={{ color: "blue.600" }}
                >
                  {documentTitle}
                </Text>
              )}
              <IconButton variant="ghost" size="xs" color="gray.500">
                <LuStar size={16} />
              </IconButton>
            </HStack>
            <HStack gap={3}>
              {getMenuItems(editor).map((menu) => (
                <Menu.Root key={menu.label}>
                  <Menu.Trigger asChild>
                    <Button
                      fontSize="sm"
                      px={2}
                      py={1}
                      variant="ghost"
                      size="xs"
                      disabled={isProcessing}
                    >
                      {menu.label}
                    </Button>
                  </Menu.Trigger>
                  <Menu.Content minW="200px" py={1}>
                    {menu.items.map((item, index) => (
                      <div key={item.label}>
                        {item.separator && index > 0 && <Separator my={1} />}
                        <Menu.Item
                          value={item.label}
                          cursor="pointer"
                          onClick={() =>
                            handleMenuAction(menu.label, item.label)
                          }
                          disabled={item.disabled || isProcessing}
                        >
                          <HStack
                            gap={3}
                            align="center"
                            justify="space-between"
                            w="full"
                          >
                            <HStack gap={3}>
                              <Icon as={item.icon} boxSize={4} />
                              <Text fontSize="sm">{item.label}</Text>
                            </HStack>
                            {item.shortcut && (
                              <Text fontSize="xs" color="gray.500">
                                {item.shortcut}
                              </Text>
                            )}
                          </HStack>
                        </Menu.Item>
                      </div>
                    ))}
                  </Menu.Content>
                </Menu.Root>
              ))}
            </HStack>
          </VStack>
        </HStack>
        <HStack gap={4}>
          {isProcessing && (
            <Text fontSize="sm" color="gray.500">
              Processing...
            </Text>
          )}
          <IconButton variant="ghost">
            <LuMessageSquare size={20} />
          </IconButton>
          <HStack gap={0}>
            <IconButton variant="ghost">
              <LuVideo size={20} />
            </IconButton>
            <IconButton variant="ghost" size="xs">
              <LuChevronDown size={14} />
            </IconButton>
          </HStack>
          <Button borderRadius="full" px={6} gap={2} colorPalette="blue">
            <LuLock size={14} />
            Share
          </Button>
          <Avatar
            fallback={<Text fontSize="sm">SA</Text>}
            name="Segun Adebayo"
            src="https://bit.ly/sage-adebayo"
          />
        </HStack>
      </Flex>
      {/* Hidden file input for opening files */}
      <input
        ref={fileInputRef}
        type="file"
        accept=".docx,.html,.txt"
        style={{ display: "none" }}
        onChange={handleFileOpen}
      />
      {/* Open File Dialog */}
      <Dialog.Root
        open={openFileDialog}
        onOpenChange={(e) => setOpenFileDialog(e.open)}
      >
        <Portal>
          <Dialog.Backdrop />
          <Dialog.Positioner>
            <Dialog.Content>
              <Dialog.Header>
                <Dialog.Title>Open Document</Dialog.Title>
              </Dialog.Header>
              <Dialog.Body>
                <VStack gap={3} align="stretch">
                  <Text fontSize="sm" color="gray.600">
                    Supported formats: .docx, .html, .txt
                  </Text>
                  <Button
                    onClick={() => fileInputRef.current?.click()}
                    w="full"
                    disabled={isProcessing}
                  >
                    <LuFolder />
                    {isProcessing ? "Processing..." : "Choose File"}
                  </Button>
                </VStack>
              </Dialog.Body>
              <Dialog.Footer>
                <Button
                  variant="outline"
                  onClick={() => setOpenFileDialog(false)}
                  disabled={isProcessing}
                >
                  Cancel
                </Button>
              </Dialog.Footer>
            </Dialog.Content>
          </Dialog.Positioner>
        </Portal>
      </Dialog.Root>
    </>
  )
}

export const Toolbar = () => {
  return (
    <Box px={4}>
      <HStack
        bg="bg.muted"
        p={2}
        gap={1}
        rounded="50px"
        mt="4"
        overflowX="auto"
      >
        <IconButton variant="ghost" size="sm">
          <LuSearch />
        </IconButton>
        <RichTextEditor.ControlGroup>
          <Control.Undo />
          <Control.Redo />
        </RichTextEditor.ControlGroup>
        <RichTextEditor.ControlGroup>
          <Control.FontFamily width="140px" />
          <Control.FontSize width="80px" />
        </RichTextEditor.ControlGroup>
        <RichTextEditor.ControlGroup>
          <Control.Bold />
          <Control.Italic />
          <Control.Underline />
          <Control.Strikethrough />
        </RichTextEditor.ControlGroup>
        <RichTextEditor.ControlGroup>
          <Control.H1 />
          <Control.H2 />
          <Control.H3 />
        </RichTextEditor.ControlGroup>
        <RichTextEditor.ControlGroup>
          <Control.AlignLeft />
          <Control.AlignCenter />
          <Control.AlignRight />
        </RichTextEditor.ControlGroup>
        <RichTextEditor.ControlGroup>
          <Control.BulletList />
          <Control.OrderedList />
        </RichTextEditor.ControlGroup>
        <RichTextEditor.ControlGroup>
          <LinkControl />
          <InsertImageControl />
        </RichTextEditor.ControlGroup>
      </HStack>
    </Box>
  )
}

export const SidebarOutline = ({ editor }: { editor: Editor }) => {
  if (!editor) return null
  const headings: { level: number; text: string; id: string }[] = []
  if (editor.getJSON().content) {
    editor.getJSON().content.forEach((node, i) => {
      if (node.type === "heading") {
        const { attrs = {}, content = [] } = node
        const level = attrs.level ?? 1
        const id = attrs.id ?? `heading-${i}`
        const text = content.map((c: any) => c.text).join("") ?? ""
        headings.push({ level, text, id })
      }
    })
  }
  const getPaddingLeft = (level: number = 1) => {
    return (level - 1) * 16 + 4
  }
  const scrollToHeading = (id: string) => {
    const el = document.getElementById(id)
    if (el) el.scrollIntoView({ behavior: "smooth", block: "start" })
  }
  return (
    <VStack align="stretch" gap={0} h="full">
      <Text fontWeight={"bold"}>Contents</Text>
      <VStack align="stretch" gap={1} p={2} overflowY="auto" flex="1">
        {headings.length === 0 ? (
          <Text fontSize="sm" textAlign="center" p={4}>
            Headings you add to the document will appear here
          </Text>
        ) : (
          headings.map((h) => (
            <Button
              key={h.id}
              variant="ghost"
              size="sm"
              pl={`${getPaddingLeft(h.level)}px`}
              py={2}
              onClick={() => scrollToHeading(h.id)}
              lineClamp="1"
              truncate
            >
              <Icon
                as={LuFileText}
                mr={2}
                flexShrink={0}
                color="gray.500"
                boxSize={4}
              />
              {h.text}
            </Button>
          ))
        )}
      </VStack>
    </VStack>
  )
}

export const LinkControl = forwardRef<
  HTMLButtonElement,
  Omit<Control.ButtonControlProps, "icon" | "label">
>(function LinkControl(props, ref) {
  const { editor } = useRichTextEditorContext()
  const [open, setOpen] = useState(false)
  const [url, setUrl] = useState("")
  const [external, setExternal] = useState(false)
  const [position, setPosition] = useState<{
    top: number
    left: number
  } | null>(null)
  const triggerId = useId()
  if (!editor) return null
  const handleOpen = () => {
    const markAttrs = editor.getAttributes("link")
    setUrl(markAttrs.href ?? "")
    setExternal(markAttrs.target === "_blank")
    const { from } = editor.state.selection
    const coords = editor.view.coordsAtPos(from)
    setPosition({
      top: coords.bottom,
      left: coords.left,
    })
    setOpen(true)
  }
  const handleApply = () => {
    const trimmed = url.trim()
    if (!trimmed) {
      editor.chain().focus().unsetLink().run()
      setOpen(false)
      return
    }
    const isValid = /^https?:\/\//i.test(trimmed)
    const finalUrl = isValid ? trimmed : `https://${trimmed}`
    editor
      .chain()
      .focus()
      .extendMarkRange("link")
      .setLink({ href: finalUrl, ...(external ? { target: "_blank" } : {}) })
      .run()
    setOpen(false)
  }
  const positioning = position
    ? {
        strategy: "fixed" as const,
        placement: "bottom-start" as const,
        gutter: 8,
        getAnchorRect: () => ({
          x: position.left,
          y: position.top,
          height: 0,
        }),
      }
    : undefined
  return (
    <Popover.Root
      open={open}
      onOpenChange={(e) => setOpen(e.open)}
      positioning={positioning}
      ids={{ trigger: triggerId }}
    >
      <Tooltip content="Insert Link" ids={{ trigger: triggerId }}>
        <Popover.Root>
          <Popover.Trigger asChild>
            <IconButton
              ref={ref}
              size="2xs"
              aria-label="Insert Link"
              onClick={handleOpen}
              variant={editor.isActive("link") ? "subtle" : "ghost"}
              {...props}
            >
              <LuLink />
            </IconButton>
          </Popover.Trigger>
        </Popover.Root>
      </Tooltip>
      <Popover.Positioner>
        <Popover.Content p="3" minW="280px">
          <Popover.Body>
            <Text fontWeight="medium" mb="2">
              Insert Link
            </Text>
            <Input
              placeholder="Enter URL"
              value={url}
              onChange={(e) => setUrl(e.target.value)}
              size="sm"
              mb="3"
              onKeyDown={(e) => {
                if (e.key === "Enter") handleApply()
              }}
              autoFocus
            />
            <HStack mb="4" align="center">
              <Switch.Root
                checked={external}
                onCheckedChange={(e) => setExternal(e.checked)}
                size="sm"
              >
                <Switch.HiddenInput />
                <Switch.Control>
                  <Switch.Thumb />
                </Switch.Control>
                <Switch.Label>Open in new tab</Switch.Label>
              </Switch.Root>
            </HStack>
            <HStack justify="flex-end" gap="2">
              <Button size="sm" variant="ghost" onClick={() => setOpen(false)}>
                Cancel
              </Button>
              <Button size="sm" onClick={handleApply}>
                Apply
              </Button>
            </HStack>
          </Popover.Body>
        </Popover.Content>
      </Popover.Positioner>
    </Popover.Root>
  )
})

export function InsertImageControl() {
  const { editor } = useRichTextEditorContext()
  const [open, setOpen] = useState(false)
  const [files, setFiles] = useState<File[]>([])
  if (!editor) return null
  return (
    <>
      <Control.ButtonControl
        icon={<LuImage />}
        label="Insert Image"
        onClick={() => setOpen(true)}
        variant="ghost"
      />
      <Dialog.Root open={open} onOpenChange={(e) => setOpen(e.open)}>
        <Dialog.Trigger asChild />
        <Portal>
          <Dialog.Backdrop />
          <Dialog.Positioner>
            <Dialog.Content maxW="lg">
              <Dialog.Header>
                <Dialog.Title>Insert Image</Dialog.Title>
              </Dialog.Header>
              <Dialog.Body>
                <Tabs.Root defaultValue="url">
                  <Tabs.List>
                    <Tabs.Trigger value="url">
                      <LuLink /> Embed URL
                    </Tabs.Trigger>
                    <Tabs.Trigger value="upload">
                      <LuUpload /> Upload File
                    </Tabs.Trigger>
                  </Tabs.List>
                  <Tabs.Content value="url">
                    <Box display="flex" gap="2" mt="4">
                      <Input
                        placeholder="Enter image URL"
                        id="image-url-input"
                      />
                      <Button
                        onClick={() => {
                          const url = (
                            document.getElementById(
                              "image-url-input"
                            ) as HTMLInputElement
                          ).value
                          if (url) {
                            editor.chain().focus().setImage({ src: url }).run()
                            setOpen(false)
                          }
                        }}
                      >
                        Insert
                      </Button>
                    </Box>
                  </Tabs.Content>
                  <Tabs.Content value="upload">
                    <FileUpload.Root
                      maxW="xl"
                      alignItems="stretch"
                      maxFiles={1}
                      accept="image/*"
                      onFileAccept={(accepted) => {
                        const uploaded = accepted.files ?? []
                        setFiles(uploaded)
                        if (uploaded[0]) {
                          const url = URL.createObjectURL(uploaded[0])
                          editor.chain().focus().setImage({ src: url }).run()
                          setOpen(false)
                        }
                      }}

                    >
                      <FileUpload.HiddenInput />
                      <FileUpload.Dropzone>
                        <Icon size="md" color="fg.muted">
                          <LuUpload />
                        </Icon>
                        <FileUpload.DropzoneContent>
                          <Box>Drag and drop a file here</Box>
                          <Box color="fg.muted">.png, .jpg up to 5MB</Box>
                        </FileUpload.DropzoneContent>
                      </FileUpload.Dropzone>
                      <FileUpload.List files={files} />
                    </FileUpload.Root>
                  </Tabs.Content>
                </Tabs.Root>
              </Dialog.Body>
              <Dialog.Footer mt="4">
                <Button variant="outline" onClick={() => setOpen(false)}>
                  Cancel
                </Button>
              </Dialog.Footer>
            </Dialog.Content>
          </Dialog.Positioner>
        </Portal>
      </Dialog.Root>
    </>
  )
}

export function slugify(text: string) {
  return text
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
}

export const HeadingWithSlug = Heading.extend({
  addAttributes() {
    return {
      ...this.parent?.(),
      id: {
        default: null,
        parseHTML: (element) => element.getAttribute("id"),
        renderHTML: (attributes) => ({
          id: attributes.id,
        }),
      },
    }
  },
  addProseMirrorPlugins() {
    return [
      new Plugin({
        appendTransaction: (_transactions, _oldState, newState) => {
          const tr = newState.tr
          let modified = false
          newState.doc.descendants((node, pos) => {
            if (node.type.name === "heading") {
              const text = node.textContent
              const slug = slugify(text)
              if (node.attrs.id !== slug) {
                tr.setNodeMarkup(pos, undefined, {
                  ...node.attrs,
                  id: slug,
                })
                modified = true
              }
            }
          })
          return modified ? tr : null
        },
      }),
    ]
  },
})

export const getMenuItems = (editor: Editor) => [
  {
    label: "File",
    items: [
      { label: "New", icon: LuPlus, shortcut: "Ctrl+N" },
      { label: "Open", icon: LuFolder, shortcut: "Ctrl+O" },
      { label: "Make a copy", icon: LuCopy, separator: true },
      { label: "Download", icon: LuDownload, shortcut: "Ctrl+S" },
    ],
  },
  {
    label: "Edit",
    items: [
      { label: "Undo", icon: LuUndo, shortcut: "Ctrl+Z" },
      { label: "Redo", icon: LuRedo, shortcut: "Ctrl+Y" },
      { label: "Cut", icon: LuScissors, shortcut: "Ctrl+X", separator: true },
      { label: "Copy", icon: LuCopy, shortcut: "Ctrl+C" },
      { label: "Paste", icon: LuClipboard, shortcut: "Ctrl+V" },
    ],
  },
  {
    label: "View",
    items: [
      { label: "Zoom in", icon: LuZoomIn, shortcut: "Ctrl++" },
      { label: "Zoom out", icon: LuZoomOut, shortcut: "Ctrl+-" },
      { label: "Full screen", icon: LuMaximize, shortcut: "F11" },
    ],
  },
  {
    label: "Insert",
    items: [
      { label: "Image", icon: LuImage, shortcut: "Ctrl+Alt+I" },
      { label: "Table", icon: LuTable },
      { label: "Drawing", icon: LuPenTool },
    ],
  },
  {
    label: "Format",
    items: [
      { label: "Bold", icon: LuBold, shortcut: "Ctrl+B" },
      { label: "Italic", icon: LuItalic, shortcut: "Ctrl+I" },
      { label: "Underline", icon: LuUnderline, shortcut: "Ctrl+U" },
    ],
  },
  {
    label: "Tools",
    items: [
      { label: "Spelling", icon: LuSpellCheck },
      { label: "Word count", icon: LuFileDigit, shortcut: "Ctrl+Shift+C" },
    ],
  },
  {
    label: "Extensions",
    items: [
      { label: "Add-ons", icon: LuPuzzle },
      { label: "Apps Script", icon: LuCode },
    ],
  },
  {
    label: "Help",
    items: [
      { label: "Docs Help", icon: LuCircleHelp },
      { label: "Keyboard shortcuts", icon: LuSettings, shortcut: "Ctrl+/" },
    ],
  },
]