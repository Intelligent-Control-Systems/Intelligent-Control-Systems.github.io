# ICS Lab: Content Editing Guide

This package includes the complete `index.html`, the content loader, and editable JSON files. The main file preserves the supplied webpage and already connects `assets/content.js`.

## One-time installation

1. Place `index.html`, `content/`, and `assets/` in your website root. Keep your existing `images/` folder.
2. Commit the files to your GitHub Pages repository and wait for deployment.
3. The loader is already included in this main file. Do not add another copy of its script tag.

## Update only the projects

If you already use the main file with `assets/content.js` connected, replace only `content/projects.json` and commit the change. Keep the filename exactly `projects.json` and keep it inside `content/`. Wait for deployment, then refresh the webpage.

The projects file contains 11 verified funded projects: 4 active and 7 past projects as of 6 December 2026, plus one hidden copy-and-edit template. Existing generic research-theme cards are replaced by these funded-project entries. All instructions and descriptions are in English. Status labels and funding periods are displayed in the existing card layout; no new loader is required. Public source links, faculty roles, and original project titles are included. Short card titles are editorial summaries; official titles are given in the expanded overview where shortened. Past projects from earlier institutions identify those institutions.

Funding and role details were checked against the linked KAKEN records, JST ASPIRE listing, and ASPIRE-CPDS project and members pages. `_sources` and `_verifiedOn` record verification details for editors and are not displayed. News and position entries are retained from the previously supplied content files.

Active/Past labels are maintained manually and are not automatically updated when a funding period ends. Use `"enabled": false` to hide an individual record if needed. The 23H01436/23K26130 record is listed once because the numbers refer to phases of the same award.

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

## Project diagrams and faculty order

The main page hides decorative project diagrams and collapses their empty media areas. Project cards remain full width within their grid columns at tablet sizes. Real project photographs can still appear when provided and successfully loaded. Faculty cards are ordered as Masaaki Nagahara, Mengmou Li, Takumi Iwata, and Yu Zhou. To apply these presentation changes to an existing site, replace the root `index.html`; no content JSON changes are needed.

## Student list

The People section includes a Students subsection below the faculty cards. Until names are supplied, it displays "Student information will be added soon." The HTML contains a commented example entry with a name and optional program or year. When adding names, populate `ul.students-list`, remove its `hidden` attribute, and remove the placeholder paragraph. No student names or program details have been invented.

## Compact publications

Each publication is displayed as one flowing citation: linked title, authors, venue, then a single PDF link. Entries wrap naturally on narrow screens. Per-entry category badges, separate link rows, and BibTeX panels have been removed; type filtering and text search remain available. PDF links for papers may point to author manuscripts or preprints rather than publisher-formatted versions, as identified by the link tooltip.

Additional author-hosted PDF sources checked for this update:

- Mirror descent paper: https://arxiv.org/abs/2304.03886
- Augmented primal-dual paper: https://arxiv.org/abs/2410.02192
- Homogeneous attitude control paper: https://arxiv.org/abs/2210.01530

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

## Current PhD recruitment

The positions file contains two opportunities, each for one PhD student: mobile robot learning and human-robot interaction, and learning for cable-driven household manipulation. Each card links to the shared application form in `index.html`. The application deadline and the admission application-window text have been removed; both `deadline` values are `null`. The existing residency eligibility, April 2027 intake, and examination information are retained. This form is an initial lab inquiry and does not replace formal admission or fellowship applications.

Funding information was checked on 7 December 2026. No fellowship award, tuition waiver, or funding is guaranteed by the advertisement. Applicants should check official calls for current conditions.

### CV upload and faculty email notifications

Deploy `index.html`, `assets/application.js`, and `content/positions.json` together. The form uses native HTTPS multipart submission to [FormSubmit](https://formsubmit.co/documentation). It asks for name, email, affiliation, opportunity, a short introduction, and one PDF CV (up to 10 MB). Default reCAPTCHA and a honeypot are enabled. The provider processes uploaded materials; the applicant must agree before submission. Do not put applications or CVs in this public repository.

| Delivery | Recipient |
| --- | --- |
| To | Yu Zhou — yuzhou@hiroshima-u.ac.jp |
| CC | Masaaki Nagahara — nagam@hiroshima-u.ac.jp |
| CC | Mengmou Li — mengmou@hiroshima-u.ac.jp |
| CC | Takumi Iwata — tiwata@hiroshima-u.ac.jp |

**Required activation before accepting real applications:**

1. Open the deployed site through HTTPS, fill the form with clearly labeled test data and a non-sensitive sample PDF, and complete FormSubmit's verification.
2. Open the activation email sent to `yuzhou@hiroshima-u.ac.jp` and confirm the form. Check spam if necessary. This is required once for this form; changing its primary recipient requires activation again.
3. Submit a second test with a sample PDF after activation. Verify all four recipients receive the message and attachment, and that Reply goes to the applicant. Do not use a real CV for the first test: FormSubmit does not retain uploaded files while waiting for activation.
4. Announce the form only after this delivery check passes. Frontend tests alone cannot confirm email delivery. If the provider cannot deliver, the page also offers an email application link addressed to all four faculty members.

No email password or API key belongs in the repository. To update recipients, edit the form `action`, `_cc`, privacy/recipient text, and fallback email link in `index.html` together. When editing position titles, update the opportunity options in the form to match. Native browser submission opens FormSubmit for its verification and result; the website does not display a fabricated success message.

Official sources:

- Doctoral admission schedule: https://www.hiroshima-u.ac.jp/adse/admission/d_admission
- Previous April-entry fellowship call: https://www.hiroshima-u.ac.jp/en/fellowship/news/94454
- Program and call status: https://www.hiroshima-u.ac.jp/en/fellowship/globaldoctoralfellowship
- October 2026 application guidelines and support attachment: https://www.hiroshima-u.ac.jp/system/files/290027/Hiroshima%20University%20Global%20Doctoral%20Fellowship%20Application%20Guidelines%20%28October%202026%29.pdf
- FY2026 establishment announcement: https://www.hiroshima-u.ac.jp/en/news/94246

The original establishment announcement quoted a lower salary figure; the entries use the later support documentation. Employment payments vary with working status and deductions. No fellowship award, tuition waiver, or funding for either lab position is guaranteed by the advertisement.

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
