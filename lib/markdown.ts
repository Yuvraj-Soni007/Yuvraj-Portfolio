export function escapeHtml(text: string): string {
  return text
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;");
}

function parseInlineMarkdown(text: string): string {
  return escapeHtml(text)
    .replace(/\*\*(.*?)\*\*/g, '<strong class="text-[#F5F5FF] font-semibold">$1</strong>')
    .replace(
      /`([^`]+)`/g,
      '<code class="bg-[#050509] border border-[#191930] text-[#21D4FD] px-1.5 py-0.5 rounded font-mono text-[11px]">$1</code>'
    );
}

export function parseMarkdown(md: string): string {
  const blocks = md.split(/```(\w*)\n([\s\S]*?)```/g);
  const htmlParts: string[] = [];

  for (let i = 0; i < blocks.length; i += 3) {
    const prose = blocks[i] ?? "";
    const lines = prose.split("\n");
    let inList = false;

    for (const rawLine of lines) {
      const line = rawLine.trim();
      if (!line) {
        if (inList) {
          htmlParts.push("</ul>");
          inList = false;
        }
        continue;
      }

      if (line.startsWith("## ")) {
        if (inList) {
          htmlParts.push("</ul>");
          inList = false;
        }
        htmlParts.push(
          `<h2 class="text-base md:text-lg font-bold text-[#F5F5FF] mt-6 mb-2 tracking-tight font-sans">${parseInlineMarkdown(line.slice(3))}</h2>`
        );
      } else if (line.startsWith("### ")) {
        if (inList) {
          htmlParts.push("</ul>");
          inList = false;
        }
        htmlParts.push(
          `<h3 class="text-xs md:text-sm font-bold text-[#8B5CF6] mt-5 mb-2 uppercase tracking-wider font-mono">${parseInlineMarkdown(line.slice(4))}</h3>`
        );
      } else if (line.startsWith("- ")) {
        if (!inList) {
          htmlParts.push('<ul class="space-y-1.5 my-3 pl-4">');
          inList = true;
        }
        htmlParts.push(
          `<li class="flex items-start gap-2 text-xs md:text-sm text-[#A1A1B5]"><span class="text-[#21D4FD] mt-1">•</span><span>${parseInlineMarkdown(line.slice(2))}</span></li>`
        );
      } else {
        if (inList) {
          htmlParts.push("</ul>");
          inList = false;
        }
        htmlParts.push(
          `<p class="text-xs md:text-sm text-[#A1A1B5] leading-relaxed my-2.5">${parseInlineMarkdown(line)}</p>`
        );
      }
    }

    if (inList) {
      htmlParts.push("</ul>");
    }

    const codeBody = blocks[i + 2];
    if (codeBody !== undefined) {
      htmlParts.push(
        `<pre class="my-4 p-4 rounded-xl bg-[#050509] border border-[#191930] overflow-x-auto font-mono text-[11px] text-[#E2E2F5] leading-relaxed"><code>${escapeHtml(codeBody.trim())}</code></pre>`
      );
    }
  }

  return htmlParts.join("");
}
