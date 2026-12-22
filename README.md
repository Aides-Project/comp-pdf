# PDF for Aides

Requires Aides 0.9.0 or later with file and format host v1. Use the official signed catalog in production. In an isolated development workspace enable PDF in an Area, select only the needed source files or folder on the host and allow list and read. Bind the Skill to the same connector and use local Chat. No account, network, background work, Widget or scripts. Grants are specific to the installation, Area and device.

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
