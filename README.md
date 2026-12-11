# The Door in the Schoolyard

An English-language Grade 4 story about technology in everyday life. Join Reem for an opening practice, six lessons with two ways to explore each one, and a final practice in the library.

[Play the published story](https://m7medsh-2005.github.io/door-in-the-schoolyard/)

## Run locally

Extract the whole ZIP and open [index.html](index.html) in a modern browser. The story, images, audio, videos, and captions work offline. Progress and sound settings are saved in the browser for the copy you open.

For a local server, run this command from the project folder and open [the preview](http://127.0.0.1:4173/).

```powershell
python -m http.server 4173 --bind 127.0.0.1
```

## Project structure

| Path | Contents |
| --- | --- |
| `index.html` | Entry point, navigation, notebook and video dialogs |
| `src/content/lessons.js` | Story text, activities, answer keys and feedback |
| `src/game/` | Lesson state, answers, saved progress and pointer input |
| `src/ui/` | Scene templates and responsive styles |
| `assets/images/` | Schoolyard, doorway, map, Reem and video posters |
| `assets/audio/` and `assets/video/` | Local sound effects and the three clips |
| `assets/fonts/` | Local Rubik fonts and their license |
| `production/blender/` | Editable Blender scenes and the scene-building script |
| `docs/` | Curriculum scenario and media credits |

The site uses HTML, CSS and vanilla JavaScript. GitHub Pages serves it from the root of the `main` branch.

## Edit the artwork

Open `production/blender/courtyard.blend` in Blender. Use the scene menu to select the old doorway, the schoolyard, the fieldwork shot, the recording lab, or Reem. The timeline contains the camera, door, scan and signal animation. The site uses the exported WebP and MP4 files.
