# PDF for Aides

Requires Aides 0.9.0 or later with file, format and system host v1. Use the official signed catalog in production. In an isolated development workspace enable PDF in an Area, select only the needed source files or folder on the host and allow list and read. Bind the Skill to the same connector and use local Chat. No account, network, background work, Widget or scripts. Grants are specific to the installation, Area and device.

Ask “Where is the review date on pages 1 and 2 of A.pdf? Cite the page.” Select the exact PDF if ambiguous. The text layer is searched literally, ignoring case. A scan can have no text. References use original filenames and page numbers starting at one. Signed documents remain read-only. Locked, malformed, active or restricted files can be refused. Reopen changed files, reconnect to the same device after an outage and request fresh access after revocation.

No database or migration. Originals stay with their owner after unbinding or removal. Never send page text to a remote service. To roll back, remove the binding and use an approved compatible version.

## Development

Use Node.js 24.12 or later and the exact tools revision pinned in both workflows. Run from a clean checkout with a sibling tools clone.

~~~sh
git clone https://github.com/Aides-Project/components.git .aides-tools
git -C .aides-tools checkout --detach "$(awk -F@ '/uses: Aides-Project/{print $2}' .github/workflows/check.yml)"
export AIDES_COMPONENT_CLI="$PWD/.aides-tools/cli/index.mts"
for step in inspect validate locales test; do node "$AIDES_COMPONENT_CLI" "$step" component || exit 1; done
node --test test/*.test.mjs
node "$AIDES_COMPONENT_CLI" package component dist
node "$AIDES_COMPONENT_CLI" verify dist/*.zip dist/*.sha256
~~~

Use only a disposable compatible debug host for ZIP tests. Review the archive and receipts before release. No public installation until the signed catalog supports these host operations.

Optional macOS reader test in a disposable Python environment
~~~sh
python3 -m pip install pypdf==5.9.0 reportlab==4.4.4
AIDES_FORMAT_RUNNER=/absolute/path/to/debug/AidesFormatRunner python3 test/pdf_reader.py -v
~~~

## Review and save

Bind the PDF View and the Skill to the same connector. Choose a separate output folder with create permission only when saving. The page lists the first 200 entries. Narrow the source selection for larger folders. Check each source and preview its thumbnail. Turn angles are additional clockwise degrees. Stage one selected page, a pair from A, or one page from each of two sources. Review the order, final rotations and output thumbnails, then request **Save As**. Editing any field clears the preview. Split by staging one page per new filename. Use local Chat for longer selections.

Try “Combine A.pdf page 2 rotated 90° clockwise with B.pdf page 1. Save as Combined.pdf.” Select at most 16 files totaling 32 MiB and 500 pages. Signed or encrypted documents and unsupported forms cannot be assembled. Do not use passwords or active content. Each new copy needs a separate review. No source replacement or deletion. Approved copies stay after removal. On collision pick another name. A missing confirmation requires checking the receipt and destination before another attempt. Only an ok item with matching SHA-256 confirms the copy.

## 中文说明

在同一领域绑定 PDF 视图、技能和连接器，仅授予所需原件的列举与读取权限。另存时另选输出目录并允许新建。逐页查看文字和缩略图，逐份确认组装权限。可让本地聊天将 A 的第 2 页顺时针旋转 90°，再接上 B 的第 1 页。核对页序和最终角度后另存为新文件。拆分时逐页另存，文件名不可重复。修改字段后需重新暂存。中断时先查回执，再核对目标目录。撤权后重新选择，不覆盖原件。卸载保留原件及已另存的副本。

## Scanned pages · 扫描页

Read the selected page first. When no text layer is present, choose **Recognize scan** for that source or explicitly ask local Chat to recognize one page. Vision runs on the workspace host. Review the OCR label, source, page and confidence (0 to 1) against the thumbnail. A score is an estimate. Empty text means no recognition. Use the image preview when recognition is unavailable. No indexing, remote fallback or modification of the PDF.

仅在所选页没有文字层时，按需选择对应来源的识别按钮。也可以明确让本地聊天识别指定页。请对照缩略图检查 OCR 来源、页码、置信度和文字。识别结果为空表示未识别到文字。识别不可用时仍可预览图像。不会自动送往云端。
