# ICS Lab: Content Editing Guide

This update package moves Projects, News, and Open Positions into separate JSON files. It works with the single-page HTML supplied in the conversation and retains its layout, styles, illustrations, and interactions. Existing entries are copied from that HTML; their factual details have not been independently verified.

## One-time installation

1. Extract the package. Place the `content` and `assets` folders in the website root, alongside your existing `index.html`. Keep the existing `images` folder.
2. Add the following line immediately before `</body>` in `index.html`, after the existing inline script:

```html
<script src="assets/content.js" defer></script>
```

3. Commit the updated `index.html` and both folders to your GitHub Pages repository. Wait for deployment, then open the website.

After installation, edit these files to update the corresponding entries:

| Section | File |
| --- | --- |
| Projects | `content/projects.json` |
| News | `content/news.json` |
| Open Positions | `content/positions.json` |

Entries appear in their order in the JSON array. Commit your changes and wait for deployment before checking the updated website.

## Use the template inside each file

The first object in every JSON file is a complete template with the fields used by that section. It has `"enabled": false`, so it stays hidden while the existing entries remain visible.

1. Find the first `{ ... }` object, which contains `_instructions` and `"enabled": false`.
2. Copy the entire object and paste the copy immediately after the template. Separate adjacent objects with a comma.
3. Replace the sample title, description, image, date, and links with your actual content.
4. Set `"enabled": true` on your copy and commit the changes to publish the entry.

You can also edit and enable the original template directly. The `_instructions` field is for editors only and never appears on the website. You may keep or remove it. JSON does not support comments, so this field provides instructions without breaking the file format.

Use `""` for an optional link or image you do not need. Use `null` when there is no application deadline. Replace placeholders such as `YOUR ...`, `your-project.jpg`, and `your-email@example.com` before publishing. Descriptions are displayed as plain text.

For example, a completed news entry could look like this:

```json
{
  "enabled": true,
  "date": "2026-12-06",
  "type": "Website",
  "title": "Welcome to our lab website",
  "description": "Explore our research, people, publications, and opportunities.",
  "link": "#research"
}
```

This example is not automatically added to the website. Keep the hidden template first and place your latest announcement immediately after it.

## Projects fields

| Field | How to fill it in |
| --- | --- |
| `title` | Project title. Required. |
| `kicker` | Short category label above the title. |
| `description` | Short project introduction. Required. |
| `image` | Image path, such as `images/my-project.jpg`. Use `""` if no photograph is available. |
| `imageAlt` | Description of what the image shows, for accessibility. |
| `illustration` | Fallback illustration: `sparse`, `network`, or `learning`. |
| `tags` | List of keywords, such as `["Robotics", "Control"]`. |
| `overview` | Longer explanation shown when the reader expands the overview. |
| `link` | Project URL or section link. Use `""` if unnecessary. |
| `linkText` | Text displayed for the link. |
| `enabled` | Set to `true` to display the entry or `false` to hide it. Defaults to visible when omitted. |

Keep photographs in the `images` folder. The selected illustration is shown if a photograph is unavailable.

## News fields

| Field | How to fill it in |
| --- | --- |
| `date` | Required. Use `2026`, `2026-12`, or `2026-12-06`. |
| `type` | Category, such as `Publication`, `Award`, or `Event`. |
| `title` | News headline. Required. |
| `description` | Announcement text. Required. |
| `link` | Destination when the headline is clicked. Use `""` for a headline without a link. |
| `enabled` | Set to `true` to display the entry or `false` to hide it. |

News is not automatically sorted. Place the newest visible entry first in the array, after the hidden template if you keep it.

## Open Positions fields

| Field | How to fill it in |
| --- | --- |
| `title` | Position or opportunity title. Required. |
| `status` | Display label, such as `Open` or `By inquiry`. |
| `description` | Research topic, eligibility, funding, and application requirements. Required. |
| `deadline` | Date in `YYYY-MM-DD` format, such as `2027-03-31`, or `null` if none. |
| `link` | Application URL or email link starting with `mailto:`. |
| `linkText` | Text displayed for the application or contact link. |
| `enabled` | Set to `true` to display the entry or `false` to hide it. |

Deadlines are displayed only. Positions are not automatically closed or removed. Update the status or set `"enabled": false` when a position closes.

## Adding, editing, and removing entries

- Edit an entry by changing its field values.
- Add an entry by copying a complete `{ ... }` object. Separate objects with commas.
- Remove an entry by deleting its object and adjusting the surrounding commas.
- Temporarily hide an entry by setting `"enabled": false`.
- Clear a section by replacing the entire file contents with `[]`. The website will display an empty-state message.
- Use double quotation marks for JSON strings. Do not add a trailing comma after the last field or object.
- JSON does not support comments. Escape quotation marks inside strings with a backslash.
- Descriptions are plain text; HTML and Markdown are not interpreted.

## Previewing and fallback content

JSON is loaded over HTTP. Preview the deployed GitHub Pages website, or run `python3 -m http.server 8000` in the website root and visit `http://localhost:8000`. Opening the HTML directly with a `file://` URL may prevent JSON loading.

Original HTML entries remain as fallback content. A successful JSON load replaces them without duplication. If a file is missing or invalid, or JavaScript is disabled, the original HTML entries remain available. A successfully loaded empty array `[]` clears the corresponding list. Keep the original project illustrations for use when photographs are unavailable.

This package separates the list entries in the three sections. Section headings, introductory text, and the contact panel beside Open Positions remain in `index.html`.
