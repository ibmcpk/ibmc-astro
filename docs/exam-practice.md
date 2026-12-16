# Mathematics exam practice

The Exams navigation link opens the practice interface. The initial shared access key is `MYP-PRACTICE-2026` (version 1); change it before distributing access. This is a convenience gate, not security: the key, questions and application are public, and browser storage and clocks can be changed.

## Pages CMS

The existing Pages CMS configuration includes **Mathematics practice exams** and **Exam access key**. Sign in with an account authorized to edit this repository and select the branch used for publishing. A save commits content; the site's existing GitHub Actions deployment publishes changes from main. Check the deployment finishes before sharing a changed key.

To rotate, change the key **and increase the numeric version** in the same save. Existing leases run until their own expiry. Expired browsers need a newer version. The one-calendar-month calculation clamps month-end dates to the last day of the next month. Resetting browser storage circumvents the check. Students should not clear storage if they want to retain answers.

Each exam is a JSON file in `src/data/exams`. Create an exam in Pages CMS, give it a unique, stable exam ID, and add questions and parts with unique, stable IDs. Do not change IDs after publishing: they identify saved student work. Marks and text can be edited independently. Use `$...$` around inline LaTeX, for example `$\\frac{1}{2}x^2$`, and use ordinary words for currency (rather than dollar signs). Upload diagrams through the image field. Images are public. The interface currently provides one shared question context and one answer box per part; it is not a freeform visual layout editor.

Answers accept typed text, inline LaTeX (`$...$`) and pasted or uploaded images. They stay in localStorage on the same browser and device. Large images can exhaust browser storage; the interface warns if saving fails. Download the complete current question as a PNG as a backup. The timer is optional, counts up, and is not a proctoring mechanism.

Desmos MYP scientific is embedded as a third-party calculator and requires internet access. The Capture working button asks the browser to share a screen or tab, captures one frame, then lets the student drag a rectangle around the working; only that cropped image is inserted in the selected answer. It is an image, not editable mathematical text. The browser must support screen sharing and the student must explicitly select the correct screen or tab. If screen sharing is unavailable, students can take a screenshot and paste it into an answer or use Insert image. The embedded page cannot be read directly because it is cross-origin; this is not a direct Desmos API screenshot. The question PNG contains inserted images, not the live calculator.

## Verification

The CMS field definitions are based on the documented Pages CMS nested object, list, image and JSON collection model. The sample JSON was checked against the configured required fields and the site was built locally. A live Pages CMS edit/save/publish test still requires an authorized CMS login and should be performed before relying on the authoring workflow. In particular, confirm image uploads and multi-part editing there.
