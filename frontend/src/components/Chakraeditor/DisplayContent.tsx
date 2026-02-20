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
import CodeBlockLowlight from "@tiptap/extension-code-block-lowlight"

import { TextStyleKit } from "@tiptap/extension-text-style"
import { useEditor } from "@tiptap/react"
import StarterKit from "@tiptap/starter-kit"
import { CharacterCount } from '@tiptap/extensions/character-count'
import { getHierarchicalIndexes, TableOfContents } from '@tiptap/extension-table-of-contents'
import { RichTextEditor, } from "@/components/ui/rich-text-editor"

import { Box, Splitter} from "@chakra-ui/react"
import { lowlight, 
  OutlinePanel} from "../ui/helper-funtions"
import { slugify } from "../Hooks/useTexteditor"


interface RichtexteditorProps {
  content?: string | null;
}

export interface RichTexteditorHandle {
  getHTML: () => string
  getContent: () => any
}

const DisplayContent = forwardRef<RichTexteditorHandle, RichtexteditorProps>(
  ({ content = null }, ref) => {
  // const [floatMenu, setFloatMenu] = useState<boolean>(false)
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
    editable: false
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
        <Splitter.Root panels={[{id: "a"}, {id: 'b'}]} defaultSize={[20, 80]}>
          <Splitter.Panel id="a" bg={"#efe0ca"} rounded={"5px"}>
            <Box overflowY={"auto"} textAlign={"justify"}>
              <OutlinePanel headings={headings} scrollToHeading={scrollToHeading} />
            </Box>
          </Splitter.Panel>
          <Splitter.ResizeTrigger id="a:b"/>
          <Splitter.Panel id="b" bg="#efe0ca" ml={"10px"} shadow={"3px 3px 15px 5px #0f0e0b"} rounded={"7px"}>
            <Box overflowY={"auto"} h={"60vh"} minHeight={"100vh"}
               p={"20px"} textAlign={"justify"} fontFamily={"SemiBold"} fontWeight={"500"} fontSize={"20px"}
            >
              <RichTextEditor.Content/>
            </Box>
          </Splitter.Panel>
        </Splitter.Root>
      </RichTextEditor.Root>  
    </Box>
  )
  },
)
export default DisplayContent

