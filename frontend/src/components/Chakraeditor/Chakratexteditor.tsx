
import {
  Box, Splitter, Text,
} from "@chakra-ui/react"
import Highlight from "@tiptap/extension-highlight"
import Image from "@tiptap/extension-image"
import Link from "@tiptap/extension-link"
import Subscript from "@tiptap/extension-subscript"
import Superscript from "@tiptap/extension-superscript"
import TaskItem from "@tiptap/extension-task-item"
import TaskList from "@tiptap/extension-task-list"
import TextAlign from "@tiptap/extension-text-align"
import { TextStyleKit, Color } from "@tiptap/extension-text-style"
import { useEditor } from "@tiptap/react"
import StarterKit from "@tiptap/starter-kit"
import { RichTextEditor,} from "@/components/ui/rich-text-editor"
import { useState, forwardRef, useImperativeHandle, useEffect, useCallback } from "react"
import { LinkBubbleMenu, GoogleDocsHeader, Toolbar, HeadingWithSlug} from "../Hooks/useTexteditor" 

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
    author: userProp[];
    slug: string;
    title: string;
    genre: GenreProp[];
    cover_image: string;
    is_full_cover: boolean;
    isPublic: boolean
    is_published: boolean
}

// Custom outline renderer component
const OutlinePanel = ({ headings, scrollToHeading }: { headings: any[]; scrollToHeading: (id: string) => void }) => (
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
              p={2}
              pl={2 + (h.level - 1) * 12}
              fontSize="sm"
              bg="transparent"
              _hover={{ bg: "gray.100" }}
              onClick={(e) => {
                e.preventDefault()
                e.stopPropagation()
                scrollToHeading(h.id)
              }}
              border="none"
              cursor="pointer"
              type="button"
            >
              {h.text}
            </Box>
          ))}
        </Box>
      )}
    </Box>
  </Box>
)

const Chakratexteditor = forwardRef(({content}: {content: string}, ref) => {
  const [linkBubblePosition, setLinkBubblePosition] = useState<{ top: number; left: number } | null>(null)
  const [headings, setHeadings] = useState<any[]>([])
  
  const editor = useEditor({
    extensions: [
      StarterKit.configure({ heading: false }),
      HeadingWithSlug.configure({ levels: [1, 2, 3] }),
      TextStyleKit,
      Color,
      Highlight.configure({ multicolor: true }),
      Subscript,
      Superscript,
      TextAlign.configure({ types: ["heading", "paragraph"] }),
      Link.configure({ openOnClick: false }),
      Image,
      TaskList,
      TaskItem.configure({ nested: true }),
    ],
    content: content,
    onUpdate: ({ editor }) => {
      // Extract headings from editor content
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
    },
    onSelectionUpdate: ({ editor }) => {
      if (editor.isActive("link")) {
        const { from } = editor.state.selection
        const domAtPos = editor.view.domAtPos(from)
        const node = domAtPos.node as HTMLElement
        const linkElement =
          node.nodeType === Node.TEXT_NODE ? node.parentElement : node
        if (linkElement && linkElement.tagName === "A") {
          const rect = linkElement.getBoundingClientRect()
          setLinkBubblePosition({
            top: rect.bottom + window.scrollY + 8,
            left: rect.left + window.scrollX + rect.width / 2,
          })
        }
      } else {
        setLinkBubblePosition(null)
      }
    },
    shouldRerenderOnTransaction: true,
    immediatelyRender: false,
  })

  useImperativeHandle(ref, () => ({
    getHTML: () => editor?.getHTML() || '',
    getContent: () => editor?.getJSON() || null,
  }), [editor])

  // Update editor content when the content prop changes
  useEffect(() => {
    if (editor && content) {
      editor.commands.setContent(content)
    }
  }, [content, editor])

  const scrollToHeading = useCallback((id: string) => {
    const el = document.getElementById(id)
    if (el) {
      el.scrollIntoView({ behavior: "smooth", block: "start" })
    }
  }, [])

  if (!editor) return null

  return (
    <RichTextEditor.Root editor={editor}>
      <GoogleDocsHeader editor={editor} />
      <Toolbar />

      <Splitter.Root
          panels={[{ id: "a" }, { id: "b" }]}
          defaultSize={[20, 80]}
          borderWidth="1px"
          minH="60"
          >
          <Splitter.Panel id="a">
              <Box
            w="280px"
            borderRight="1px solid"
            borderColor="border"
            display="flex"
            flexDirection="column"
            overflow="hidden"
          >
            <OutlinePanel headings={headings} scrollToHeading={scrollToHeading} />
          </Box>
          </Splitter.Panel>
          <Splitter.ResizeTrigger id="a:b" />
          <Splitter.Panel id="b">
            <Box
              overflowY="auto"
              position="relative"
            >
              <RichTextEditor.Content />
              {linkBubblePosition && (
                <LinkBubbleMenu
                  editor={editor}
                  position={linkBubblePosition}
                  onClose={() => setLinkBubblePosition(null)}
                />
              )}
            </Box>
          </Splitter.Panel>
      </Splitter.Root>
    </RichTextEditor.Root>
  )
})

Chakratexteditor.displayName = 'Chakratexteditor'

export default Chakratexteditor
