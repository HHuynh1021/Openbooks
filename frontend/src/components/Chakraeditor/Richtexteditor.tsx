import { useState, useCallback, useEffect, forwardRef, useImperativeHandle } from "react"
import Subscript from "@tiptap/extension-subscript"
import Superscript from "@tiptap/extension-superscript"
import TextAlign from "@tiptap/extension-text-align"
import Highlight from "@tiptap/extension-highlight"
import TaskItem from "@tiptap/extension-task-item"
import TaskList from "@tiptap/extension-task-list"
import Image from "@tiptap/extension-image"
import Link from "@tiptap/extension-link"
import { TableKit } from '@tiptap/extension-table'
import { DragHandle } from "@tiptap/extension-drag-handle-react"
import { LuGripVertical } from "react-icons/lu"
import CodeBlockLowlight from "@tiptap/extension-code-block-lowlight"
import { BubbleMenu } from "@tiptap/react/menus"

import { TextStyleKit } from "@tiptap/extension-text-style"
import { useEditor } from "@tiptap/react"
import StarterKit from "@tiptap/starter-kit"
import { CharacterCount } from '@tiptap/extensions/character-count'
import { getHierarchicalIndexes, TableOfContents } from '@tiptap/extension-table-of-contents'
import { Control, RichTextEditor, } from "@/components/ui/rich-text-editor"

import { Box, Icon, Checkbox, Wrap, Splitter} from "@chakra-ui/react"
import { InsertImageControl, lowlight, ToggleTaskList, IndentTask, OutdentTask, AddTask, 
  InsertTableControl, UndoRedoControl, OutlinePanel} from "../ui/helper-funtions"
import { slugify } from "../Hooks/useTexteditor"


interface RichtexteditorProps {
  content?: string | null;
}

export interface RichTexteditorHandle {
  getHTML: () => string
  getContent: () => any
}
const sanitizeContent = (value?: string | null) => {
  if (!value) return ""
  const trimmed = value.trim()
  
  // Remove any blob: image URLs from saved content
  const sanitized = trimmed.replace(
    /src="blob:[^"]*"/g, 
    'src=""'  // or remove the img tag entirely
  )
  
  if (sanitized.startsWith("{") || sanitized.startsWith("[")) {
    try {
      const parsed = JSON.parse(sanitized)
      // Also sanitize JSON content - remove image nodes with blob src
      const cleanJson = removeBlobImages(parsed)
      return cleanJson
    } catch {
      return sanitized
    }
  }
  return sanitized
}

const removeBlobImages = (json: any): any => {
  if (!json || typeof json !== 'object') return json
  if (Array.isArray(json)) return json.map(removeBlobImages)
  
  // If this is an image node with a blob src, remove it
  if (json.type === 'image' && json.attrs?.src?.startsWith('blob:')) {
    return null  // will filter out below
  }
  
  return {
    ...json,
    content: json.content
      ?.map(removeBlobImages)
      .filter(Boolean)  // remove nulls
  }
}
const RichTexteditor = forwardRef<RichTexteditorHandle, RichtexteditorProps>(
  ({ content = null }, ref) => {
  const [floatMenu, setFloatMenu] = useState<boolean>(false)
  const [items, setItems] = useState<string[]>([])
  const [headings, setHeadings] = useState<any[]>([])
  const [charCount, setCharCount] = useState(0)
  const [wordCount, setWordCount] = useState(0)

  const scrollToHeading = useCallback((id: string) => {
      const el = document.getElementById(id)
      if (el) {
        el.scrollIntoView({ behavior: "smooth", block: "start" })
      }
    }, [])

  const editor = useEditor({
    extensions: [
      StarterKit.configure({ codeBlock: false }),
      Subscript,
      Superscript,
      TextAlign.configure({ types: ["paragraph", "heading"] }),
      TextStyleKit,
      Link.configure({ openOnClick: false }),
      Highlight.configure({
        multicolor: true,
      }),
      CharacterCount.configure({
        mode: "textSize",
      }),
      TaskList,
      TaskItem.configure({
        nested: true,
      }),
      TableKit.configure({
        table: {
          resizable: true,
        },
      }),
      TableOfContents.configure({
        anchorTypes: ['heading', 'customAnchorType'],
        getIndex: getHierarchicalIndexes,
        getId:(content) => slugify(content),
        onUpdate(content) {
          setItems(content)
        },
      }),

      Image,
      CodeBlockLowlight.configure({ lowlight })
    ],
    content: content,
    onUpdate: ({ editor }) => {
      const json = editor.getJSON()
      const headingsList: any[] = []
      if (json.content) {
        json.content.forEach((node: any, i: number) => {
          if (node.type === "heading") {
            const level = node.attrs?.level ?? 1
            const id = node.attrs?.id ?? `heading-${i}`
            const text = node.content?.map((c: any) => c.text).join("") ?? ""
            headingsList.push({ level, text, id })
          }
        })
      }
      setHeadings(headingsList)
      setCharCount(editor.storage.characterCount.characters())
      setWordCount(editor.storage.characterCount.words())
    },
    shouldRerenderOnTransaction: true,
    immediatelyRender: false,
  })

  useImperativeHandle(
    ref,
    () => ({
      getHTML: () => editor?.getHTML() || "",
      getContent: () => editor?.getJSON() || null,
    }),
    [editor],
  )

  const parseEditorContent = (value?: string | null) => {
    if (!value) return ""
    const trimmed = value.trim()
    if (trimmed.startsWith("{") || trimmed.startsWith("[")) {
      try {
        return JSON.parse(trimmed)
      } catch {
        return value
      }
    }
    return value
  }

  const extractHeadings = (editorInstance: typeof editor) => {
    if (!editorInstance) return []
    const json = editorInstance.getJSON()
    const headingsList: any[] = []
    if (json.content) {
      json.content.forEach((node: any, i: number) => {
        if (node.type === "heading") {
          const level = node.attrs?.level ?? 1
          const id = node.attrs?.id ?? `heading-${i}`
          const text = node.content?.map((c: any) => c.text).join("") ?? ""
          headingsList.push({ level, text, id })
        }
      })
    }
    return headingsList
  }

  useEffect(() => {
    if (!editor) return
    const parsedContent = parseEditorContent(content)
    editor.commands.setContent(parsedContent as any)
    setHeadings(extractHeadings(editor))
    setCharCount(editor.storage.characterCount.characters())
    setWordCount(editor.storage.characterCount.words())
  }, [content, editor])

if (!editor) return null

return (
    <Box>
      <RichTextEditor.Root editor={editor}>
        {floatMenu && editor && (
      <BubbleMenu editor={editor}>
        <Wrap w={"250px"} justify={"space-evenly"}
          shadow={"md"} roundedTop={"5px"} mb={"10px"} bg={"gray.100"}>
          <Box>
            <RichTextEditor.ControlGroup>
              <UndoRedoControl/>
            </RichTextEditor.ControlGroup>
            <RichTextEditor.ControlGroup>
              <Control.FontFamily />
              <Control.FontSize />
            </RichTextEditor.ControlGroup>

            <RichTextEditor.ControlGroup>
              <Control.TextColor />
            </RichTextEditor.ControlGroup>


            <RichTextEditor.ControlGroup>
              <Control.Bold />
              <Control.Italic />
              <Control.Underline />
              <Control.Strikethrough />
              <Control.Code />
            </RichTextEditor.ControlGroup>
          </Box>

          <RichTextEditor.ControlGroup>
            <InsertImageControl />
          </RichTextEditor.ControlGroup>

          <RichTextEditor.ControlGroup>
            <InsertTableControl />
          </RichTextEditor.ControlGroup>
          
          <RichTextEditor.ControlGroup>
            <Control.BulletList />
            <Control.OrderedList />
            <Control.Blockquote />
          </RichTextEditor.ControlGroup>

          <RichTextEditor.ControlGroup>
            <ToggleTaskList />
            <IndentTask />
            <OutdentTask />
            <AddTask />
          </RichTextEditor.ControlGroup>

          <RichTextEditor.ControlGroup>
            <Control.Highlight />
          </RichTextEditor.ControlGroup>

          <RichTextEditor.ControlGroup>
            <Control.H1 />
            <Control.H2 />
            <Control.H3 />
            <Control.H4 />
          </RichTextEditor.ControlGroup>
          <Box>
            <Checkbox.Root
              size={"sm"}
              checked={floatMenu}
              onCheckedChange={(e) => setFloatMenu(!!e.checked)}
            >
              <Checkbox.HiddenInput/>
              <Checkbox.Control/>
              <Checkbox.Label>Floating Menu</Checkbox.Label>
            </Checkbox.Root>
          </Box>
        </Wrap>
      </BubbleMenu>
        )}
        <RichTextEditor.Toolbar justifyContent={"space-between"} 
          shadow={"md"} roundedTop={"5px"} mb={"10px"} bg={"gray.100"}>
          <RichTextEditor.ControlGroup>
            <UndoRedoControl/>
          </RichTextEditor.ControlGroup>
          <RichTextEditor.ControlGroup>
            <Control.FontFamily />
            <Control.FontSize />
          </RichTextEditor.ControlGroup>

          <RichTextEditor.ControlGroup>
            <Control.TextColor />
          </RichTextEditor.ControlGroup>


          <RichTextEditor.ControlGroup>
            <Control.Bold />
            <Control.Italic />
            <Control.Underline />
            <Control.Strikethrough />
            <Control.Code />
          </RichTextEditor.ControlGroup>

          <RichTextEditor.ControlGroup>
              <InsertImageControl />
          </RichTextEditor.ControlGroup>

          <RichTextEditor.ControlGroup>
            <InsertTableControl />
          </RichTextEditor.ControlGroup>
          
          <RichTextEditor.ControlGroup>
            <Control.BulletList />
            <Control.OrderedList />
            <Control.Blockquote />
          </RichTextEditor.ControlGroup>

          <RichTextEditor.ControlGroup>
            <ToggleTaskList />
            <IndentTask />
            <OutdentTask />
            <AddTask />
          </RichTextEditor.ControlGroup>

          <RichTextEditor.ControlGroup>
            <Control.Highlight />
          </RichTextEditor.ControlGroup>

          <RichTextEditor.ControlGroup>
            <Control.H1 />
            <Control.H2 />
            <Control.H3 />
            <Control.H4 />
          </RichTextEditor.ControlGroup>
          <Box>
            <Checkbox.Root
              size={"sm"}
              checked={floatMenu}
              onCheckedChange={(e) => setFloatMenu(!!e.checked)}
            >
              <Checkbox.HiddenInput/>
              <Checkbox.Control/>
              <Checkbox.Label>Floating Menu</Checkbox.Label>
            </Checkbox.Root>
          </Box>
        </RichTextEditor.Toolbar>

        <DragHandle editor={editor}>
          <Box
            pos="relative"
            top="-0.5"
            insetStart="-1"
            cursor="grab"
            color="fg.muted"
            opacity="0.6"
            _hover={{ opacity: 1, color: "fg" }}
            _active={{ cursor: "grabbing" }}
          >
            <Icon asChild boxSize="4">
              <LuGripVertical />
            </Icon>
          </Box>
        </DragHandle>
        <Splitter.Root panels={[{id: "a"}, {id: 'b'}]} defaultSize={[20, 80]}>
          <Splitter.Panel id="a">
            <Box overflowY={"auto"}>
              <OutlinePanel headings={headings} scrollToHeading={scrollToHeading} />
            </Box>
          </Splitter.Panel>
          <Splitter.ResizeTrigger id="a:b"/>
          <Splitter.Panel id="b">
            <Box overflowY={"auto"} h={"60vh"} minHeight={"100vh"}>
              <RichTextEditor.Content/>
            </Box>
          </Splitter.Panel>
        </Splitter.Root>

        <RichTextEditor.Footer justify="flex-end" textStyle="xs" shadow={"sm"} mt={"5px"} roundedBottom={"5px"}>
          <Box fontVariantNumeric="tabular-nums">Characters: {charCount}</Box>
          <Box fontVariantNumeric="tabular-nums">Words: {wordCount}</Box>
          </RichTextEditor.Footer>
      </RichTextEditor.Root>  
    </Box>
  )
  },
)
export default RichTexteditor