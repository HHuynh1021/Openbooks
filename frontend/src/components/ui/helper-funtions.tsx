import { useState, useRef} from "react"
import type { Editor } from "@tiptap/react"
import { Avatar, Dialog, Portal, Button, Tabs, FileUpload, Icon, Box, Input, Text, VStack, IconButton, HStack, Menu, Separator, Flex} from "@chakra-ui/react"
import { Control, createBooleanControl, useRichTextEditorContext,} from "./rich-text-editor"
import {
  LuImage,
  LuLink,
  LuListChecks,
  LuArrowLeft,
  LuChevronDown,
  LuCircleHelp,
  LuFileText,
  LuLock,
  LuMessageSquare,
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
import { all, createLowlight } from "lowlight"
import css from "highlight.js/lib/languages/css"
import js from "highlight.js/lib/languages/javascript"
import ts from "highlight.js/lib/languages/typescript"
import html from "highlight.js/lib/languages/xml"
import { FaTable, FaUndo, FaRedo } from "react-icons/fa";
import { FcAddRow, FcAddColumn, FcDeleteDatabase  } from "react-icons/fc";
import { AiOutlineDeleteRow , AiOutlineDeleteColumn } from "react-icons/ai";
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

export function InsertImageControl() {
  const { editor } = useRichTextEditorContext()
  const [open, setOpen] = useState(false)
  const [files, setFiles] = useState<File[]>([])
  const [pendingSrc, setPendingSrc] = useState("")
  const [isUploading, setIsUploading] = useState(false)

  

  if (!editor) return null

  const uploadEditorImage = async (file: File) => {
    const data = new FormData()
    data.append("image", file)
    const response = await api.post("/books/editor/upload_image/", data, {
      headers: {
        "Content-Type": "multipart/form-data",
      },
    })
    return response.data?.url as string
  }

  const insertImage = (src: string) => {
    if (!src) return

    const chain = editor.chain().focus()
    if ("setImage" in chain && typeof chain.setImage === "function") {
      chain.setImage({ src }).run()
      return
    }

    editor.commands.focus()
    if (typeof editor.commands.setImage === "function") {
      editor.commands.setImage({ src })
      return
    }

    editor.commands.insertContent({ type: "image", attrs: { src } })
  }

  return (
    <>
      <Control.ButtonControl
        icon={<LuImage />}
        label="Insert Image"
        onClick={() => setOpen(true)}
        variant="ghost"
      />

      <Dialog.Root
        open={open}
        onOpenChange={(e) => {
          setOpen(e.open)
          if (!e.open) {
            setPendingSrc("")
            setFiles([])
          }
        }}
      >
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
                        value={pendingSrc}
                        onChange={(e) => setPendingSrc(e.target.value)}
                      />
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
                          setPendingSrc(url)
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
                <Button
                  loading={isUploading}
                  onClick={async () => {
                    try {
                      if (files[0]) {
                        setIsUploading(true)
                        const uploadedUrl = await uploadEditorImage(files[0])
                        if (uploadedUrl) {
                          insertImage(uploadedUrl)
                        }
                      } else if (pendingSrc) {
                        insertImage(pendingSrc)
                      }
                      setOpen(false)
                    } catch (error) {
                      console.error("Failed to upload editor image:", error)
                      alert("Failed to upload image. Please try again.")
                    } finally {
                      setIsUploading(false)
                    }
                  }}
                  disabled={isUploading || (!pendingSrc && files.length === 0)}
                >
                  {isUploading ? "Uploading..." : "Save"}
                </Button>
              </Dialog.Footer>
            </Dialog.Content>
          </Dialog.Positioner>
        </Portal>
      </Dialog.Root>
    </>
  )
}

export const lowlight = createLowlight(all)
  lowlight.register("html", html)
  lowlight.register("css", css)
  lowlight.register("js", js)
  lowlight.register("ts", ts)

export const ToggleTaskList = createBooleanControl({
  label: "Toggle Task List",
  icon: LuListChecks,
  command: (editor) => editor.chain().focus().toggleTaskList().run(),
  getVariant: (editor) => (editor.isActive("taskList") ? "subtle" : "ghost"),
})

export const IndentTask = createBooleanControl({
  label: "Indent Task",
  icon: LuArrowRight,
  command: (editor) => editor.chain().focus().sinkListItem("taskItem").run(),
  getVariant: (editor) => (editor.isActive("taskItem") ? "subtle" : "ghost"),
})

export const OutdentTask = createBooleanControl({
  label: "Outdent Task",
  icon: LuArrowLeft,
  command: (editor) => editor.chain().focus().liftListItem("taskItem").run(),
  getVariant: (editor) => (editor.isActive("taskItem") ? "subtle" : "ghost"),
})

export const AddTask = createBooleanControl({
  label: "Add Task",
  icon: LuPlus,
  command: (editor) =>
    editor
      .chain()
      .focus()
      .insertContent(
        `<li data-type="taskItem" data-checked="false">New task</li>`,
      )
      .run(),
  getVariant: (editor) => (editor.isActive("taskItem") ? "subtle" : "ghost"),
})

export function InsertTableControl() {
  const { editor } = useRichTextEditorContext()

  if (!editor) return null

  return (
    <>
      <Button variant={"plain"} size="2xs" border={"0.2px solid"}
        onClick={() => {editor.chain().focus().insertTable({ rows: 3, cols: 3, withHeaderRow: true }).run()
        }} title="Quick Table (3x3)">
        <FaTable/>
      </Button>
      <Button size="2xs" variant={"outline"} border={"0.2px solid"}
        onClick={() => editor.chain().focus().addRowAfter().run()} 
        // disabled={!editor.can().addRowAfter()} 
        title="Add Row (click inside table first)">
        <FcAddRow/>
      </Button>
      <Button size="2xs" variant={"outline"} border={"0.2px solid"}
        onClick={() => editor.chain().focus().deleteRow().run()} 
        // disabled={!editor.can().deleteRow()} 
        title="Delete Row (click inside table first)">
        <AiOutlineDeleteRow/>
      </Button>
      <Button size="2xs" variant={"outline"} border={"0.2px solid"}
        onClick={() => editor.chain().focus().addColumnAfter().run()} 
        // disabled={!editor.can().addColumnAfter()} 
        title="Add Column (click inside table first)">
          <FcAddColumn/>
      </Button>
      <Button size="2xs" variant={"outline"} border={"0.2px solid"}
        onClick={() => editor.chain().focus().deleteColumn().run()} 
        // disabled={!editor.can().deleteColumn()} 
        title="Delete Column (click inside table first)">
        <AiOutlineDeleteColumn/>
      </Button>
      <Button size="2xs" variant={"solid"} colorPalette="red" border={"0.2px solid"}
        onClick={() => editor.chain().focus().deleteTable().run()} 
        // disabled={!editor.can().deleteTable()} 
        title="Delete Entire Table (click inside table first)">
        <FcDeleteDatabase/>
      </Button>
    </>
  )
}
export function UndoRedoControl () {
  const { editor } = useRichTextEditorContext()

  if (!editor) return null
  return (
    <>
      <Button variant={"plain"} size="2xs" 
        onClick={() => { editor.chain().focus().undo().run(); 
        editor.view.updateState(editor.state) }} title="Undo">
        <FaUndo/>
      </Button>
      <Button variant={"plain"} size="2xs" 
        onClick={() => { editor.chain().focus().redo().run(); 
        editor.view.updateState(editor.state) }} title="Redo">
        <FaRedo />
      </Button>
    </>
  )
}

export const SidebarOutline = ({ editor }: { editor: Editor }) => {
  if (!editor) return null

  const headings: { level: number; text: string; pos: number }[] = []

  editor.state.doc.descendants((node, pos) => {
    if (node.type.name === "heading") {
      const level = node.attrs.level ?? 1
      const text = node.textContent ?? ""
      headings.push({ level, text, pos })
    }
  })

  if (headings.length === 0) {
    return (
      <Box p="3" fontSize="sm" color="fg.muted">
        No headings
      </Box>
    )
  }

  return (
    <Box p="2" display="flex" flexDirection="column" gap="1" overflowY="auto">
      {headings.map((heading, index) => (
        <Button
          key={`${heading.pos}-${index}`}
          variant="ghost"
          size="sm"
          justifyContent="flex-start"
          pl={(heading.level - 1) * 3}
          onClick={() => {
            editor.chain().focus().setTextSelection(heading.pos).run()
          }}
        >
          {heading.text || "Untitled"}
        </Button>
      ))}
    </Box>
  )
}
export const OutlinePanel = ({ headings, scrollToHeading }: { headings: any[]; scrollToHeading: (id: string) => void }) => (
  <Box h="100%" display="flex" flexDirection="column">
    <Text fontWeight="bold" p={2}>Contents</Text>
    <Box flex={1} overflowY="auto" p={2}>
      {headings.length === 0 ? (
        <Text fontSize="sm" textAlign="center" color="gray.500" mt={4}>
          Add headings to document
        </Text>
      ) : (
        <Box>
          {headings.map((h, idx) => (
            <Box
              key={`${h.id}-${idx}`}
              as="button"
              w="100%"
              textAlign="left"
              p={"10px"}
              // pl={2+(h.level-2)*12}
              fontSize="16px"
              fontFamily={"SemiBold"}
              fontWeight={"400"}
              // fontStyle={"italic"}
              bg="transparent"
              _hover={{ bg: "gray.100" }}
              onClick={(e) => {
                e.preventDefault()
                e.stopPropagation()
                scrollToHeading(h.id)
              }}
              border="none"
              cursor="pointer"
              
            >
              {h.text}
            </Box>
          ))}
        </Box>
      )}
    </Box>
  </Box>
)
export const GoogleDocsHeader = ({ editor }: { editor: Editor }) => {
  const [documentTitle, setDocumentTitle] = useState("Document Title")
  const [isEditingTitle, setIsEditingTitle] = useState(false)
  const [openFileDialog, setOpenFileDialog] = useState(false)
  const [openImageDialog, setOpenImageDialog] = useState(false)
  const [zoom, setZoom] = useState(100)
  const [isFullscreen, setIsFullscreen] = useState(false)
  const [isProcessing, setIsProcessing] = useState(false)
  const fileInputRef = useRef<HTMLInputElement>(null)
  const editorContainerRef = useRef<HTMLDivElement>(null)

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

  const handleEditAction = async (action: string) => {
    switch (action) {
      case "Undo":
        editor.chain().focus().undo().run()
        break
      case "Redo":
        editor.chain().focus().redo().run()
        break
      case "Cut":
        try {
          const { from, to } = editor.state.selection
          const selectedText = editor.state.doc.textBetween(from, to, "\n")
          await navigator.clipboard.writeText(selectedText)
          editor.chain().focus().deleteSelection().run()
        } catch (err) {
          console.error("Failed to cut:", err)
        }
        break
      case "Copy":
        try {
          const { from, to } = editor.state.selection
          const selectedText = editor.state.doc.textBetween(from, to, "\n")
          await navigator.clipboard.writeText(selectedText)
        } catch (err) {
          console.error("Failed to copy:", err)
        }
        break
      case "Paste":
        try {
          const text = await navigator.clipboard.readText()
          editor.chain().focus().insertContent(text).run()
        } catch (err) {
          console.error("Failed to paste:", err)
        }
        break
    }
  }

  const handleViewAction = (action: string) => {
    switch (action) {
      case "Zoom in":
        setZoom((prev) => {
          const newZoom = Math.min(prev + 10, 200)
          if (editorContainerRef.current) {
            editorContainerRef.current.style.fontSize = `${newZoom}%`
          }
          return newZoom
        })
        break
      case "Zoom out":
        setZoom((prev) => {
          const newZoom = Math.max(prev - 10, 50)
          if (editorContainerRef.current) {
            editorContainerRef.current.style.fontSize = `${newZoom}%`
          }
          return newZoom
        })
        break
      case "Full screen":
        if (!isFullscreen) {
          document.documentElement.requestFullscreen().catch((err) => {
            console.error("Failed to enter fullscreen:", err)
          })
        } else {
          if (document.fullscreenElement) {
            document.exitFullscreen().catch((err) => {
              console.error("Failed to exit fullscreen:", err)
            })
          }
        }
        setIsFullscreen(!isFullscreen)
        break
    }
  }

  const handleInsertAction = (action: string) => {
    switch (action) {
      case "Image":
        setOpenImageDialog(true)
        break
      case "Table":
        editor.chain().focus().insertTable({ rows: 3, cols: 3, withHeaderRow: true }).run()
        break
      case "Drawing":
        alert("Drawing feature would require additional implementation")
        break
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
                          disabled={isProcessing}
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
          <Text fontSize="sm" color="gray.600">
            Zoom: {zoom}%
          </Text>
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
          <Avatar.Root>
            <Avatar.Image src=""/>
          </Avatar.Root>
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

      {/* Insert Image Dialog */}
      <Dialog.Root
        open={openImageDialog}
        onOpenChange={(e) => setOpenImageDialog(e.open)}
      >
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
                        id="google-docs-image-url-input"
                        onKeyDown={(e) => {
                          if (e.key === "Enter") {
                            const input = e.currentTarget
                            if (input.value) {
                              editor.chain().focus().setImage({ src: input.value }).run()
                              setOpenImageDialog(false)
                              input.value = ""
                            }
                          }
                        }}
                      />
                    </Box>
                  </Tabs.Content>

                  <Tabs.Content value="upload">
                    <FileUpload.Root
                      maxW="xl"
                      alignItems="stretch"
                      maxFiles={1}
                      accept="image/*"
                      onFileAccept={(accepted) => {
                        const uploaded = accepted.files?.[0]
                        if (uploaded) {
                          const url = URL.createObjectURL(uploaded)
                          editor.chain().focus().setImage({ src: url }).run()
                          setOpenImageDialog(false)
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
                    </FileUpload.Root>
                  </Tabs.Content>
                </Tabs.Root>
              </Dialog.Body>
              <Dialog.Footer mt="4">
                <Button variant="outline" onClick={() => setOpenImageDialog(false)}>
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
interface MenuItem {
  label: string
  icon: React.ElementType
  shortcut?: string
  separator?: boolean
}

export const getMenuItems = (_editor: Editor): { label: string; items: MenuItem[] }[] => [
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