// SPDX-FileCopyrightText: 2025-2026 Arcangelo Massari <info@arcangelomassari.com>
//
// SPDX-License-Identifier: ISC

// @ts-check
import { existsSync, readdirSync, readFileSync, symlinkSync } from 'node:fs';
import { homedir } from 'node:os';
import { join } from 'node:path';
import { defineConfig } from 'astro/config';
import starlight from '@astrojs/starlight';
import starlightObsidian, { obsidianSidebarEntries } from 'starlight-obsidian';
import { unified } from '@astrojs/markdown-remark';
import remarkBreaks from 'remark-breaks';
import remarkImageGrid from './src/plugins/remark-image-grid.mjs';
import stableObsidianImages from './src/plugins/stable-obsidian-images.mjs';
import removeAstroHeadDirective from './src/plugins/remove-astro-head-directive.mjs';

const vault = join(homedir(), 'Documents/obsidian/diario');
const generateFromVault = !process.env.SKIP_OBSIDIAN_GENERATION;

// The diary sits inside a larger vault whose attachments folder is outside the diary.
function linkVaultAttachments() {
	const link = join(vault, 'attachments');
	if (!existsSync(link)) symlinkSync(join(vault, '../attachments'), link);
}

// The attachments folder is shared by the whole Obsidian vault, so files cited only by private notes must stay out.
function attachmentsNotCitedByDiary() {
	const notes = readdirSync(vault)
		.filter((name) => name.endsWith('.md'))
		.map((name) => readFileSync(join(vault, name), 'utf8'))
		.join('\n');
	return readdirSync(join(vault, 'attachments'))
		.filter((name) => !notes.includes(name))
		.map((name) => `attachments/${name.replace(/[()[\]{}*?!+@\\]/g, '\\$&')}`);
}

if (generateFromVault) linkVaultAttachments();

// https://astro.build/config
export default defineConfig({
	site: 'https://arcangelo7.github.io',
	vite: {
		plugins: [removeAstroHeadDirective()],
	},
	markdown: {
		processor: unified({ remarkPlugins: [remarkBreaks, remarkImageGrid] }),
	},
	integrations: [
		starlight({
			title: 'Tu vuo far el contrattino',
			disable404Route: true,
			expressiveCode: {
				shiki: {
					langAlias: {
						SPARQL: 'sparql',
						TURTLE: 'turtle',
						ttl: 'turtle',
						HTTP: 'http',
						Dockerfile: 'dockerfile',
						ntriples: 'turtle',
						plantuml: 'text',
						hf: 'text',
					},
				},
			},
			logo: {
				src: './src/assets/logo.png',
				alt: 'Research Journal Logo',
				replacesTitle: false,
			},
			favicon: '/favicon.png',
			customCss: ['./src/styles/image-grid.css'],
			social: [{ icon: 'github', label: 'GitHub', href: 'https://github.com/arcangelo7/arcangelo7.github.io' }],
			components: {
				Sidebar: './src/components/Sidebar.astro',
				Pagination: './src/components/Pagination.astro',
			},
			sidebar: [
				{ label: 'Tu vuo far el contrattino', collapsed: false, items: [obsidianSidebarEntries] },
			],
			plugins: [
				starlightObsidian({
					vault,
					configFolder: '../.obsidian',
					ignore: generateFromVault ? attachmentsNotCitedByDiary() : [],
					skipGeneration: !generateFromVault,
				}),
			],
		}),
		stableObsidianImages(),
	],
});
