import { forwardRef, useCallback, useEffect, useImperativeHandle, useMemo, useRef, useState } from "react"
import { Box, Splitter, VStack, Text, Button, Stack } from "@chakra-ui/react"

interface RichtexteditorProps {
  content?: string | null
  fontsize?: number
  textColor?: string
  background?: string
  fontFamily?: string
  textAlign?: string
}

interface TocHeading {
  id: string
  text: string
  level: number
}

export interface RichTexteditorHandle {
  getHTML: () => string
  getContent: () => unknown
}

const MIN_LAST_PAGE_DELTA_PX = 120

const parseContent = (value?: string | null): string => {
  if (!value) return ""
  const trimmed = value.trim()

  if (trimmed.startsWith("{") || trimmed.startsWith("[")) {
    try {
      const parsed = JSON.parse(trimmed) as { type?: string; content?: unknown[] }
      if (parsed?.type === "doc" && Array.isArray(parsed.content)) {
        return parsed.content
          .map((node) => {
            if (!node || typeof node !== "object") return ""
            const typedNode = node as { type?: string; content?: Array<{ type?: string; text?: string }> }
            if (typedNode.type === "paragraph") {
              const text = (typedNode.content || [])
                .map((item) => (item.type === "text" ? item.text || "" : ""))
                .join("")
              return `<p>${text}</p>`
            }
            if (typedNode.type === "heading") {
              const text = (typedNode.content || [])
                .map((item) => (item.type === "text" ? item.text || "" : ""))
                .join("")
              return `<h2>${text}</h2>`
            }
            return ""
          })
          .join("")
      }
      return value
    } catch {
      return value
    }
  }

  return value
}

const normalizeHtmlAndExtractToc = (html: string): { html: string; toc: TocHeading[] } => {
  if (!html.trim()) return { html: "", toc: [] }

  const container = document.createElement("div")
  container.innerHTML = html

  const headings = Array.from(container.querySelectorAll("h1, h2, h3, h4, h5, h6"))
  const toc: TocHeading[] = []

  headings.forEach((heading, index) => {
    const id = `toc-heading-${index}`
    heading.setAttribute("data-toc-id", id)
    toc.push({
      id,
      text: heading.textContent?.trim() || `Heading ${index + 1}`,
      level: Number(heading.tagName.replace("H", "")) || 1,
    })
  })

  return { html: container.innerHTML, toc }
}

const DisplayContent = forwardRef<RichTexteditorHandle, RichtexteditorProps>(
  ({ content = null, fontsize = 18, fontFamily, textColor, background, textAlign }, ref) => {
    const readerRef = useRef<HTMLDivElement | null>(null)
    const [activeHeadingId, setActiveHeadingId] = useState<string | null>(null)
    const [currentPage, setCurrentPage] = useState(0)
    const [pageOffsets, setPageOffsets] = useState<number[]>([0])

    const parsedHtml = useMemo(() => parseContent(content), [content])
    const { html: displayHtml, toc } = useMemo(() => normalizeHtmlAndExtractToc(parsedHtml), [parsedHtml])

    useImperativeHandle(
      ref,
      () => ({
        getHTML: () => displayHtml,
        getContent: () => displayHtml,
      }),
      [displayHtml],
    )

    useEffect(() => {
      if (readerRef.current) {
        readerRef.current.scrollTop = 0
      }
    }, [displayHtml])

    useEffect(() => {
      const node = readerRef.current
      if (!node) return

      const updatePaging = () => {
        const pageHeight = node.clientHeight
        if (pageHeight <= 0) {
          setPageOffsets([0])
          setCurrentPage(0)
          return
        }

        const maxScrollTop = Math.max(0, node.scrollHeight - pageHeight)
        const offsets: number[] = [0]

        for (let top = pageHeight; top < maxScrollTop; top += pageHeight) {
          offsets.push(top)
        }

        if (maxScrollTop > 0) {
          const previousOffset = offsets[offsets.length - 1] ?? 0
          if (maxScrollTop - previousOffset < MIN_LAST_PAGE_DELTA_PX) {
            offsets[offsets.length - 1] = maxScrollTop
          } else {
            offsets.push(maxScrollTop)
          }
        }

        let pageIndex = 0
        for (let index = 0; index < offsets.length; index += 1) {
          if (node.scrollTop >= offsets[index] - 1) {
            pageIndex = index
          } else {
            break
          }
        }

        setPageOffsets(offsets)
        setCurrentPage(pageIndex)
      }

      updatePaging()

      node.addEventListener("scroll", updatePaging)
      const resizeObserver = new ResizeObserver(updatePaging)
      resizeObserver.observe(node)
      window.addEventListener("resize", updatePaging)

      return () => {
        node.removeEventListener("scroll", updatePaging)
        resizeObserver.disconnect()
        window.removeEventListener("resize", updatePaging)
      }
    }, [displayHtml])

    const goToPage = useCallback((pageIndex: number) => {
      const node = readerRef.current
      if (!node) return
      const total = pageOffsets.length
      if (total <= 0) return

      const next = Math.max(0, Math.min(pageIndex, total - 1))
      const targetTop = pageOffsets[next] ?? 0

      node.scrollTo({ top: targetTop, behavior: "smooth" })
      setCurrentPage(next)
    }, [pageOffsets])

    useEffect(() => {
      const handleKeyDown = (event: KeyboardEvent) => {
        if (event.altKey || event.ctrlKey || event.metaKey) return

        const target = event.target as HTMLElement | null
        const tag = target?.tagName?.toLowerCase()
        const isTyping = tag === "input" || tag === "textarea" || !!target?.isContentEditable
        if (isTyping) return

        if (event.key === "ArrowRight" || event.key === "PageDown") {
          event.preventDefault()
          goToPage(currentPage + 1)
        }
        if (event.key === "ArrowLeft" || event.key === "PageUp") {
          event.preventDefault()
          goToPage(currentPage - 1)
        }
      }

      window.addEventListener("keydown", handleKeyDown)
      return () => window.removeEventListener("keydown", handleKeyDown)
    }, [currentPage, goToPage])

    const handleTocClick = (id: string) => {
      setActiveHeadingId(id)
      const target = readerRef.current?.querySelector(`[data-toc-id="${id}"]`) as HTMLElement | null
      if (target) {
        target.scrollIntoView({ behavior: "smooth", block: "start" })
        const node = readerRef.current
        if (node && node.clientHeight > 0) {
          let pageIndex = 0
          for (let index = 0; index < pageOffsets.length; index += 1) {
            if (node.scrollTop >= pageOffsets[index] - 1) {
              pageIndex = index
            } else {
              break
            }
          }
          setCurrentPage(pageIndex)
        }
      }
    }

    const totalPages = pageOffsets.length

    const pager = (
      <Box display="flex" justifyContent="space-between" alignItems="center">
        <Button size="sm" variant="outline" onClick={() => goToPage(currentPage - 1)} disabled={currentPage === 0}>
          Previous
        </Button>
        <Text fontSize="sm" color="gray.600">
          Page {currentPage + 1} / {totalPages}
        </Text>
        <Button
          size="sm"
          variant="outline"
          onClick={() => goToPage(currentPage + 1)}
          disabled={currentPage >= totalPages - 1}
        >
          Next
        </Button>
      </Box>
    )

    return (
      <Box>
        <Splitter.Root panels={[{ id: "a" }, { id: "b" }]} defaultSize={[20, 80]} bg={background} color={textColor}>
          <Splitter.Panel id="a" rounded="5px">
            <Box overflowY="auto" h="85vh" p="20px" borderRight="1px solid" borderColor="gray.200">
              <Text fontWeight="bold" mb={3}>
                Contents
              </Text>
              <VStack align="stretch" gap={1}>
                {toc.length === 0 ? (
                  <Text fontSize="sm" color="gray.500">
                    No headings found
                  </Text>
                ) : (
                  toc.map((item) => (
                    <Button
                      key={item.id}
                      variant={activeHeadingId === item.id ? "subtle" : "ghost"}
                      justifyContent="flex-start"
                      onClick={() => handleTocClick(item.id)}
                      pl={`${Math.max(1, item.level) * 10}px`}
                      size="sm"
                      whiteSpace="normal"
                      textAlign="left"
                      h="auto"
                      py={2}
                    >
                      {item.text}
                    </Button>
                  ))
                )}
              </VStack>
            </Box>
          </Splitter.Panel>

          <Splitter.ResizeTrigger id="a:b" />

          <Splitter.Panel id="b" ml="10px" shadow="3px 3px 15px 5px #0f0e0b" rounded="7px">
            <Stack
              h="95vh"
              minH="100vh"
              display="flex"
              flexDirection="column"
            >
              {totalPages > 1 && (
                <Box px="20px" py="10px" borderBottom="1px solid" borderColor="gray.200" bg={background || "white"}>
                  {pager}
                </Box>
              )}

              {/* <Box h="10px" /> */}

              <Box
              ref={readerRef}
              overflowY="auto"
              flex="1"
              px="20px"
              py="10px"
              textAlign={textAlign}
              fontFamily={fontFamily}
              fontWeight="500"
              fontSize={`${fontsize}px`}
              css={{
                "& img": {
                  maxWidth: "min(500px, 100%)",
                  height: "auto",
                  display: "block",
                  marginInline: "auto",
                },
                "& p": {
                  marginTop: "0.75em",
                  marginBottom: "0.75em",
                },
                "& h1, & h2, & h3, & h4, & h5, & h6": {
                  marginTop: "1em",
                  marginBottom: "0.6em",
                  fontWeight: 700,
                },
                "& ul, & ol": {
                  paddingInlineStart: "1.25rem",
                  marginTop: "0.75em",
                  marginBottom: "0.75em",
                },
                "& table": {
                  width: "100%",
                  borderCollapse: "collapse",
                  marginTop: "0.75em",
                  marginBottom: "0.75em",
                },
                "& table td, & table th": {
                  border: "1px solid #ddd",
                  padding: "0.5em",
                },
              }}
            >
              <Box dangerouslySetInnerHTML={{ __html: displayHtml }} />

              </Box>

              <Box h="10px" />

              {totalPages > 1 && (
                <Box px="20px" py="10px" borderTop="1px solid" borderColor="gray.200" bg={background || "white"}>
                  {pager}
                </Box>
              )}
            </Stack>
          </Splitter.Panel>
        </Splitter.Root>
      </Box>
    )
  },
)

export default DisplayContent
