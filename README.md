# PDF for Aides

## Overview

Use PDF to find a passage, check a scan or assemble a new document from
selected pages. The PDF View and the **Review and arrange PDF pages** Skill
work on files you choose on the workspace host. Originals stay intact.

## Features

- Search the text layer for a literal phrase, ignoring case. Citations use
  the original filename and page numbers starting at 1.
- Check original page numbers and text-layer availability in a local Chat
  card. A separate OCR card shows the original page, local recognition
  marker and confidence after an explicit scan request.
- Preview a page and check whether copying and assembly are allowed.
- Recognize a single image-only page on request with local Vision OCR.
- Rotate pages clockwise, combine pages from different PDFs or split out
  individual pages. Preview the result before approving each new copy.

## Getting started

1. Install **PDF** from the official signed catalog in Aides. Add it to an
   Area and bind the PDF View and Skill to the same **Selected PDFs** connector.
2. Select the files or folder on the workspace host and allow listing and
   reading. The View lists the first 200 entries. Narrow the selection if needed.
3. In the View, choose **Source A · PDF**, enter a page number and select
   **Read and check A**. Use **Preview A** to compare the text with the page.
4. For searchable pages, turn on **Search this page**, enter a phrase and
   select **Search page A**. Use local Chat for a longer range.

## Examples

**Find a date.** Ask local Chat “Where is the review date on pages 1 and 2
of A.pdf? Cite the page.” If several files match, select the exact PDF.
A search can miss text that appears only in an image. Use the filename in
the reply and the original page in the card to check each citation. Cards
show only the selected page metadata. They expire on the originating
device and never trigger another search or scan. To see a thumbnail, open
the authorized PDF View and choose **Preview A** or **Preview B**.

**Read a scan.** If the selected page allows copying and has no text layer,
choose **Recognize scan in A** or explicitly ask local Chat to recognize
that page. Check the OCR source, page and text against the thumbnail.
Confidence ranges from 0 to 1 and is an estimate. Empty text means that
Vision recognized nothing. If recognition is unavailable, use the preview.

**Combine two pages.** Ask local Chat “Combine A.pdf page 2 rotated 90°
clockwise with B.pdf page 1. Save as Combined.pdf.” To do this in the View,
enable **Arrange two pages**, select both sources and check each page.
Enter the new filename, set the extra turn for A to 90° and choose
**Stage A then B**. Check the output order, final rotations and thumbnails
before selecting **Review Save As…**. Editing any field clears the staged copy.

For two pages from the same PDF, leave source B blank, enter the second
page number in **Page in B** and choose **Stage both page numbers from A only**.
To split a document, stage and save each page under a different filename.

**中文示例**　在同一领域绑定 PDF 视图、技能和连接器，仅授权列举与读取所需原件。
逐页检查文字、缩略图和组装权限。若没有文字层，按需选择“识别 A 中的扫描页”，
对照预览核实来源、页码、置信度和识别结果。结果为空表示未识别到文字。
识别不可用时仍可预览图像，扫描页不会自动送往云端。

本地聊天的只读卡片列出原件页码和文字层状态。对照回复中的文件名核实引用。
明确要求识别后，另一张卡片标出原件页码、本机 OCR 和置信度。卡片限发起设备
短时查看，不含原文或缩略图。查看历史不会重新识别。缩略图需在已授权的 PDF
视图中手动预览。

可以让本地聊天“将 A.pdf 的第 2 页顺时针旋转 90°，再接上 B.pdf 的第 1 页”。
另选允许新建的输出目录，核对页序和最终角度后另存。修改字段后需重新暂存。
拆分时逐页另存，文件名不可重复。中断时先查回执并核对目标目录。
撤权后重新选择。原件不会被覆盖，卸载后原件及已另存的副本均保留。

## Requirements

Use Aides 0.8.3 or later with host v1 file, format and system operations.
The Skill requires a local Chat model. No separate account or network
access is required by the component.

For assembly, select up to 16 PDFs totaling at most 32 MiB and 500 pages.
Use each source page at most once. Extra turns can be 0°, 90°, 180° or
270° clockwise. Signed PDFs are read-only. Encrypted PDFs and unsupported
forms cannot be assembled. The host can reject locked, damaged or restricted
files and active content. Never provide passwords.

## Permissions

The connector needs list and read access to the selected sources. Grants
apply to one installation, Area and device. Reopen changed files, reconnect
to the same host after an outage and request fresh access after revocation.
Keep page text out of remote services. PDF has no scripts, Widget, background
indexing or remote OCR fallback.

Staging creates no user file. To save, choose a separate output folder with
create permission and approve each copy. PDF cannot overwrite, move or
delete originals. Choose another filename on conflict. After an interruption,
use **Verify an earlier save** with the approval ID and check the destination
before retrying. Only an `ok` receipt with a matching SHA-256 confirms the copy.

Originals and saved copies remain after unbinding or removal. There is no
database to migrate. To roll back, remove the binding and use an approved
compatible version.

## Development

Use Node.js 24.12 or later and a local tools checkout with chatSummary:1 support.
The published workflow pins predate that support. Set AIDES_COMPONENT_CLI
to the absolute path of the compatible CLI before running these checks.
Keep publication on hold until the shared tools are reviewed and pinned.

~~~sh
test -f "$AIDES_COMPONENT_CLI" || exit 1
for step in inspect validate locales test; do node "$AIDES_COMPONENT_CLI" "$step" component || exit 1; done
node --test test/*.test.mjs
node "$AIDES_COMPONENT_CLI" package component dist
node "$AIDES_COMPONENT_CLI" verify dist/*.zip dist/*.sha256
~~~

Use only a disposable compatible debug host for ZIP tests. Review the archive and receipts before release. Official GitHub Releases document changes only. Aides installs official components through its signed catalog.

Optionally test the macOS reader in a disposable Python environment.

~~~sh
python3 -m pip install pypdf==5.9.0 reportlab==4.4.4
AIDES_FORMAT_RUNNER=/absolute/path/to/debug/AidesFormatRunner python3 test/pdf_reader.py -v
~~~

## Contributing

Follow the [contribution guide](CONTRIBUTING.md) and
[development checklist](AGENTS.md). Include a synthetic regression case,
describe permission and compatibility changes, and update the
[changelog](CHANGELOG.md). Report the verified archive digest in your pull
request and keep generated archives out of Git.

## License

[MIT](LICENSE). Retain the copyright and permission notice in copies.
