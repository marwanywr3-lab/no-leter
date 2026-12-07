# No Letter / بدون حرف

A small bilingual (Arabic / English) writing game. You get a topic and a banned letter, and you write at least 200 letters about the topic without using that letter. Banned letters are highlighted as you type, and the clock starts with your first keystroke.

- Three levels: easy, medium, hard (each uses a different pool of letters)
- Arabic letter forms count together (for example ي also bans ى and ئ)
- Best time per level and language is kept in `localStorage`
- A round can be shared through the URL hash

## Run

Open `index.html` in a browser. It is a single self-contained file.

## Publish on GitHub Pages

Push the folder, then go to Settings, Pages, and pick the branch root.

## Rebuild from source

```
node build.mjs
```

`src/` holds the template, game logic, styles and the key-row figure (made with the Hairline skill and its kernel). The design follows the Hallmark "Hum" theme.
