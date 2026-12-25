#!/usr/bin/env bash
set -Eeuo pipefail

main() {
	local tool file name
	local -a themes=()
	for tool in pandoc sed; do
		command -v "$tool" >/dev/null || {
			printf 'Missing %s\n' "$tool" >&2
			return 1
		}
	done
	cd -- "$(dirname -- "$0")"
	for file in ../../dist/typora/*.css; do
		name=${file##*/}
		[[ $name =~ ^[a-zA-Z0-9_-]+\.css$ ]] || {
			printf 'Invalid theme filename: %s\n' "$name" >&2
			return 1
		}
		themes+=(-V "theme=${name%.css}")
	done

	# Skip the editor instructions and the machine-specific image section.
	sed -E '2,/^\[TOC\]/d; /^## 图片与阴影/,/^!\[/d; s/==([^=]+)==/<mark>\1<\/mark>/g' ../staywithme-preview.md |
		pandoc -M title=StayWithMe --template=preview.html --mathml --no-highlight --wrap=none \
			"${themes[@]}" -t html5 -o index.html
}

main "$@"
