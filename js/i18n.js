/* ស៊ុម Suum · js/i18n.js — English / Khmer interface text.
   Plain script (not a module): files share one global scope and load in the order listed in index.html. */
/* ==========================================================================
   LANGUAGE — English / ខ្មែរ. Visible labels are swapped in place from a dictionary,
   so English stays the source of truth and switching back restores it exactly.
   ========================================================================== */
const KM={
 /* screen recordings, callouts, store languages, templates, storyboard, accessibility */
 'Screen recording':'ការថតអេក្រង់','Add screen recording (video)':'បន្ថែមការថតអេក្រង់ (វីដេអូ)',
 'A phone or desktop recording plays inside the selected device, in sync with the timeline, MP4 and GIF. You can also drop a video on the preview. Pick any Live screen to remove it.':'ការថតពីទូរស័ព្ទ ឬកុំព្យូទ័រ ចាក់នៅក្នុងឧបករណ៍ដែលបានជ្រើស ស្របតាមបន្ទាត់ពេលវេលា MP4 និង GIF។ អ្នកក៏អាចទម្លាក់វីដេអូលើផ្ទាំងមើលបានដែរ។ ជ្រើសអេក្រង់ផ្ទាល់ណាមួយ ដើម្បីដកវាចេញ។',
 'Clear all annotations':'សម្អាតចំណាំទាំងអស់','Callout text':'អត្ថបទចំណាំ','Plain':'ធម្មតា','Label':'ស្លាក','To front':'ដាក់ខាងមុខ',
 'Text':'អត្ថបទ','Arrow':'ព្រួញ','Badge':'លេខសម្គាល់','Highlight':'បន្លិច','Spotlight':'ពន្លឺផ្តោត','Text style':'រចនាប័ទ្មអត្ថបទ','Badge number or letter':'លេខ ឬអក្សរសម្គាល់',
 'Pick a tool, then tap or drag on the scene. Tap a callout to select it, drag to move it, drag its dots to reshape it. Delete removes the selected one. Badges count up 1, 2, 3…':'ជ្រើសឧបករណ៍ រួចប៉ះ ឬអូសលើឈុត។ ប៉ះចំណាំដើម្បីជ្រើស អូសដើម្បីផ្លាស់ទី អូសចំណុចរបស់វាដើម្បីប្តូររាង។ Delete លុបចំណាំដែលបានជ្រើស។ លេខសម្គាល់រាប់ឡើង ១ ២ ៣…',
 'Languages':'ភាសា','+ Add a language…':'+ បន្ថែមភាសា…','Add a language':'បន្ថែមភាសា','Base language':'ភាសាមូលដ្ឋាន','Store languages':'ភាសាសម្រាប់ហាង',
 'Edit all headlines at once':'កែចំណងជើងទាំងអស់ក្នុងពេលតែមួយ','Apply':'អនុវត្ត','Copy base headlines':'ចម្លងចំណងជើងភាសាមូលដ្ឋាន',
 'Line 1 headline, line 2 subtitle, then one line per slide. Paste a translator’s lines into another language.':'បន្ទាត់ទី ១ ចំណងជើងធំ បន្ទាត់ទី ២ ចំណងជើងរង បន្ទាប់មកមួយបន្ទាត់ក្នុងមួយស្លាយ។ បិទភ្ជាប់បន្ទាត់ពីអ្នកបកប្រែទៅភាសាផ្សេង។',
 'Templates':'គំរូ','YOUR SCREENS':'អេក្រង់របស់អ្នក','All':'ទាំងអស់','Store':'ហាង','Social':'បណ្តាញសង្គម','Template type':'ប្រភេទគំរូ',
 'Previews use your own screenshots. Store and social templates set the exact export size; Video ones add motion. Undo goes back.':'ការមើលជាមុនប្រើរូបថតអេក្រង់របស់អ្នក។ គំរូហាង និងបណ្តាញសង្គមកំណត់ទំហំនាំចេញឱ្យត្រឹមត្រូវ គំរូវីដេអូបន្ថែមចលនា។ ចុច មិនធ្វើវិញ ដើម្បីត្រឡប់ក្រោយ។',
 'Storyboard':'លំដាប់ឈុត','+ Add the current scene as a shot':'+ បន្ថែមឈុតបច្ចុប្បន្នជាឈុតថត','Play storyboard':'ចាក់លំដាប់ឈុត','Stop':'បញ្ឈប់','Clear shots':'សម្អាតឈុតថត',
 'Export storyboard MP4':'នាំចេញលំដាប់ឈុតជា MP4','Storyboard GIF':'លំដាប់ឈុតជា GIF','Edit':'កែ','Update':'ធ្វើបច្ចុប្បន្នភាព',
 'Shot length':'រយៈពេលឈុតថត','Transition into this shot':'ការផ្លាស់ប្តូរចូលឈុតនេះ','Cut':'កាត់','Fade':'រលាយ','Slide':'រុញ','Wipe':'ជូត',
 'Move earlier':'ផ្លាស់ទៅមុន','Move later':'ផ្លាស់ទៅក្រោយ','Delete shot':'លុបឈុតថត',
 'Build a video from several shots: set up the scene, add it as a shot, change the devices, screens or text, add the next. Each shot keeps its own motion and length.':'បង្កើតវីដេអូពីឈុតថតច្រើន៖ រៀបចំឈុត បន្ថែមវាជាឈុតថត ប្តូរឧបករណ៍ អេក្រង់ ឬអត្ថបទ រួចបន្ថែមឈុតបន្ទាប់។ ឈុតថតនីមួយៗរក្សាចលនា និងរយៈពេលរបស់វា។',
 'Uses the Output size and frame rate above. Transitions take half a second; screen recordings stay in sync in every shot.':'ប្រើទំហំ និងអត្រាស៊ុមនៃលទ្ធផលខាងលើ។ ការផ្លាស់ប្តូរចំណាយពេលកន្លះវិនាទី ហើយការថតអេក្រង់ស្របគ្នានៅគ្រប់ឈុតថត។',
 'Skip to the stage':'រំលងទៅផ្ទាំងមើល',
 /* header + panels */
 'Untitled scene':'ឈុតគ្មានឈ្មោះ','Export':'នាំចេញ','Devices':'ឧបករណ៍','Layers':'ស្រទាប់','Screens':'អេក្រង់',
 'Style':'រចនាប័ទ្ម','Smart':'ឆ្លាតវៃ','Canvas':'ផ្ទាំង','3D':'3D','Video':'វីដេអូ',
 'Undo (Ctrl+Z)':'មិនធ្វើវិញ (Ctrl+Z)','Undo':'មិនធ្វើវិញ','Redo (Ctrl+Shift+Z)':'ធ្វើវិញ (Ctrl+Shift+Z)','Redo':'ធ្វើវិញ',
 'Focus preview (F)':'មើលពេញអេក្រង់ (F)','Focus preview':'មើលពេញអេក្រង់','Switch theme':'ប្តូរពណ៌ផ្ទៃកម្មវិធី',
 'Search the library…':'ស្វែងរកក្នុងបណ្ណាល័យ…','Search devices':'ស្វែងរកឧបករណ៍','Use for whole scene':'ប្រើសម្រាប់ទាំងឈុត',
 'Duplicate':'ចម្លង','Delete layer':'លុបស្រទាប់','Screenshots':'រូបថតអេក្រង់',
 'Add screenshots (multiple)':'បន្ថែមរូបថតអេក្រង់ (ច្រើន)','Website or image URL':'គេហទំព័រ ឬ URL រូបភាព',
 'Capture':'ថត','Live':'ផ្ទាល់','Screenshot API key (optional)':'សោ API សម្រាប់ថតអេក្រង់ (ជម្រើស)',
 'Saved only in this browser.':'រក្សាទុកតែក្នុងកម្មវិធីរុករកនេះប៉ុណ្ណោះ។',
 'Paste image from clipboard':'បិទភ្ជាប់រូបភាពពីក្ដារតម្បៀតខ្ទាស់','Apply to all devices':'អនុវត្តទៅគ្រប់ឧបករណ៍','Clear all':'សម្អាតទាំងអស់',
 'Drop screenshots here':'ទម្លាក់រូបថតអេក្រង់នៅទីនេះ','Add many at once · tap a device first to target it':'បន្ថែមច្រើនក្នុងពេលតែមួយ · ចុចលើឧបករណ៍ជាមុនដើម្បីជ្រើសរើស',
 'tap':'ចុច','select device':'ជ្រើសឧបករណ៍','drag':'អូស','move':'ផ្លាស់ទី','pinch':'ច្បិច','scale':'ពង្រីក/បង្រួម','twist':'បង្វិល','rotate':'បង្វិល',
 '❄ Freeze':'❄ ក្លាយជារូបថត','● LIVE ✕':'● ផ្ទាល់ ✕',
 'Library sections':'ផ្នែកបណ្ណាល័យ','Inspector sections':'ផ្នែកកែសម្រួល','Panels':'ផ្ទាំង',
 /* style tab */
 'Looks':'រូបរាង','Composition':'ការរៀបចំ','Canvas ratio':'សមាមាត្រផ្ទាំង','Live screen':'អេក្រង់ផ្ទាល់',
 'Pause motion':'ផ្អាកចលនា','Resume motion':'បន្តចលនា','Flip every device':'បង្វិលគ្រប់ឧបករណ៍','Fit, don’t crop':'ដាក់ឲ្យល្មម មិនកាត់',
 'Dark chrome':'ស៊ុមងងឹត','Device finish':'ពណ៌ឧបករណ៍','Apply finish to all':'អនុវត្តពណ៌ទៅទាំងអស់','Custom colour':'ពណ៌ផ្ទាល់ខ្លួន',
 'Backdrop':'ផ្ទៃខាងក្រោយ','Transparent':'ថ្លា','Transform':'ការកែប្រែ','Scale':'ទំហំ','Rotate':'បង្វិល','Shadow':'ស្រមោល',
 'Clock':'នាឡិកា','Aurora':'អូរ៉ូរ៉ា','Music':'តន្ត្រី','Weather':'អាកាសធាតុ','Charts':'តារាង','Blank':'ទទេ',
 /* smart */
 'Smart tools':'ឧបករណ៍ឆ្លាតវៃ','Auto-style':'រចនាស្វ័យប្រវត្តិ','Auto-compose':'រៀបចំស្វ័យប្រវត្តិ','Cut out':'កាត់ផ្ទៃខាងក្រោយ',
 'Upscale 2×':'ពង្រីក ២×','Caption':'ចំណងជើងរង','Do it all':'ធ្វើទាំងអស់','Scene templates':'គំរូឈុត','Saved scenes':'ឈុតដែលបានរក្សាទុក',
 'Save current':'រក្សាទុកឈុតបច្ចុប្បន្ន','Copy share link':'ចម្លងតំណចែករំលែក','ZIP all images':'ZIP រូបភាពទាំងអស់',
 'Install app / share into Suum':'ដំឡើងកម្មវិធី / ចែករំលែកចូល Suum','Brand kit':'ឈុតម៉ាក','Save':'រក្សាទុក','Logo / watermark':'ឡូហ្គោ / ស្លាកទឹក',
 /* canvas */
 'Canvas & annotations':'ផ្ទាំង និងចំណាំ','Backdrop media':'មេឌៀផ្ទៃខាងក្រោយ','Add backdrop image / video':'បន្ថែមរូបភាព / វីដេអូផ្ទៃខាងក្រោយ',
 'Blur':'ព្រិល','Perspective':'ទស្សនវិស័យ','Reflection':'ការឆ្លុះ','Custom device frame':'ស៊ុមឧបករណ៍ផ្ទាល់ខ្លួន','Upload frame PNG':'ផ្ទុកឡើងស៊ុម PNG',
 'Frame size':'ទំហំស៊ុម','Screen crop / pan':'កាត់ / រុញអេក្រង់','Zoom':'ពង្រីក','Offset X':'ទីតាំង X','Offset Y':'ទីតាំង Y','Annotations':'ចំណាំ','Delete selected':'លុបអ្វីដែលបានជ្រើស',
 /* 3D */
 '3D View':'ទិដ្ឋភាព 3D','Enable 3D mode':'បើកមុខងារ 3D','Angle presets':'មុំដែលកំណត់ទុក','Front':'ខាងមុខ','Left ¾':'ឆ្វេង ¾','Right ¾':'ស្តាំ ¾',
 'Top down':'ពីលើចុះក្រោម','Back':'ខាងក្រោយ','Selected device':'ឧបករណ៍ដែលបានជ្រើស','Yaw / turn':'បង្វិលផ្ដេក','Pitch / tilt':'ផ្អៀងឡើងចុះ',
 'Roll / spin':'វិល','Apply angles to all':'អនុវត្តមុំទៅទាំងអស់','Reset angles':'កំណត់មុំឡើងវិញ','Scene presets':'ឈុត 3D ដែលកំណត់ទុក',
 'all devices':'គ្រប់ឧបករណ៍','Hero':'ឈុតសំខាន់','Side by side':'ជាប់គ្នា','Stack':'ជង់','Front & back':'មុខ និងក្រោយ','Flat lay':'ដាក់រាបស្មើ','Isometric':'អ៊ីសូមេទ្រិច',
 /* export */
 'Export image':'នាំចេញរូបភាព','Copy':'ចម្លង','Size preset':'ទំហំដែលកំណត់ទុក','Custom ratio · 1×–3×':'សមាមាត្រផ្ទាល់ខ្លួន · 1×–3×',
 'Export size preset':'ទំហំនាំចេញដែលកំណត់ទុក',
 /* video */
 'Video Studio':'ស្ទូឌីយោវីដេអូ','Camera motion':'ចលនាកាមេរ៉ា','Easing':'ភាពរលូន','Intensity':'កម្រិត','Staggered entrance':'ចូលជាលំដាប់',
 'Background parallax':'ប៉ារ៉ាឡាក់ស៊ីផ្ទៃខាងក្រោយ','Seamless loop':'រង្វិលជុំគ្មានថ្នេរ','Text overlay':'អក្សរគ្របលើ','Add':'បន្ថែម','Title':'ចំណងជើង',
 'Subtitle':'ចំណងជើងរង','Text size':'ទំហំអក្សរ','Watermark':'ស្លាកទឹក','Soundtrack':'តន្ត្រីផ្ទៃខាងក្រោយ','Add music':'បន្ថែមតន្ត្រី','Play':'ចាក់','Remove':'ដកចេញ',
 'Keyframe timeline':'ខ្សែពេលវេលា Keyframe','Add at playhead':'បន្ថែមត្រង់ playhead','Text animation':'ចលនាអក្សរ','Import .srt subtitles':'នាំចូលចំណងជើងរង .srt',
 'Voiceover & loops':'សំឡេងអធិប្បាយ និងរង្វិលជុំ','Record voiceover':'ថតសំឡេងអធិប្បាយ','Use as soundtrack':'ប្រើជាតន្ត្រីផ្ទៃខាងក្រោយ',
 'GIF-style loop':'រង្វិលជុំបែប GIF','WebP sprite sheet':'សន្លឹក sprite WebP','Social presets':'ទំហំបណ្ដាញសង្គម','Render queue':'ជួរដំណើរការ',
 'Add current':'បន្ថែមបច្ចុប្បន្ន','Render all queued':'ដំណើរការទាំងអស់ក្នុងជួរ','Output':'លទ្ធផល','Resolution':'គុណភាពបង្ហាញ','Orientation':'ទិសដៅ',
 'Duration':'រយៈពេល','Frame rate':'អត្រាស៊ុម','Codec':'កូដេក','Bitrate':'ប៊ីតរេត','Record video':'ថតវីដេអូ','Landscape':'ផ្ដេក','Portrait':'បញ្ឈរ',
 'Cancel':'បោះបង់','Recording your scene':'កំពុងថតឈុតរបស់អ្នក',
 /* messages */
 'Undone':'បានមិនធ្វើវិញ','Redone':'បានធ្វើវិញ','Screenshot removed':'បានលុបរូបថតអេក្រង់','All screenshots cleared':'បានសម្អាតរូបថតអេក្រង់ទាំងអស់',
 'Screenshots applied to all devices':'បានដាក់រូបថតអេក្រង់លើគ្រប់ឧបករណ៍','Add screenshots first':'សូមបន្ថែមរូបថតអេក្រង់ជាមុន',
 'ZIP exported':'បាននាំចេញ ZIP','Annotation added':'បានបន្ថែមចំណាំ','Angle preset applied':'បានអនុវត្តមុំ','Angles applied to all devices':'បានអនុវត្តមុំទៅគ្រប់ឧបករណ៍',
 'All angles reset':'បានកំណត់មុំទាំងអស់ឡើងវិញ','Custom ratio':'សមាមាត្រផ្ទាល់ខ្លួន','Live site closed':'បានបិទគេហទំព័រផ្ទាល់','Editor restored':'បានត្រឡប់ទៅកម្មវិធីកែសម្រួល',
 'Full-screen preview — press F or Esc to exit':'មើលពេញអេក្រង់ — ចុច F ឬ Esc ដើម្បីចេញ','Rendering…':'កំពុងបង្កើត…',
 'Ready — tap a device to select it, then drop screenshots or pick a live screen.':'រួចរាល់ — ចុចលើឧបករណ៍ដើម្បីជ្រើស បន្ទាប់មកទម្លាក់រូបថតអេក្រង់ ឬជ្រើសអេក្រង់ផ្ទាល់។',
 'Emoji':'អីម៉ូជី','Emoji stickers':'ស្ទីកគ័រអីម៉ូជី','Sound on':'បើកសំឡេង','Sound off':'បិទសំឡេង','Sound':'សំឡេង','Volume':'កម្រិតសំឡេង','Replay':'ចាក់ឡើងវិញ',
 'Delete':'លុប','Outline':'គ្រោង','Solid':'ពេញ','Duotone':'ពីរសម្បុរ','Glass':'កញ្ចក់','Size':'ទំហំ','Reactions':'ប្រតិកម្ម','Celebrate':'អបអរសាទរ','Fun':'សប្បាយ','Clear stickers':'សម្អាតស្ទីកគ័រ',
 'Sticker removed':'បានលុបស្ទីកគ័រ','All stickers cleared':'បានសម្អាតស្ទីកគ័រទាំងអស់','Emoji sound on':'បានបើកសំឡេងអីម៉ូជី','Emoji sound off':'បានបិទសំឡេងអីម៉ូជី',
 'Open this tab to load the emoji.':'បើកផ្ទាំងនេះដើម្បីផ្ទុកអីម៉ូជី។','Icon style':'ស្ទីលរូបតំណាង','Sticker colour':'ពណ៌ស្ទីកគ័រ',
 'Crop edges':'កាត់គែម','Top':'ខាងលើ','Bottom':'ខាងក្រោម','Left':'ឆ្វេង','Right':'ស្តាំ','Status bar':'របារស្ថានភាព','Off':'បិទ','Light':'ភ្លឺ','Dark':'ងងឹត','Screen corners':'ជ្រុងអេក្រង់',
 'Store screenshots':'រូបថតអេក្រង់សម្រាប់ហាង','Show headline in exports':'បង្ហាញចំណងជើងក្នុងការនាំចេញ','Headline':'ចំណងជើងធំ','Subtitle (optional)':'ចំណងជើងរង (ជម្រើស)',
 'Headline top / left':'ចំណងជើងលើ / ឆ្វេង','Headline bottom / right':'ចំណងជើងក្រោម / ស្តាំ','Sizes to export':'ទំហំដែលត្រូវនាំចេញ','New scene':'ឈុតថ្មី','Restored your last scene':'បានស្តារឈុតចុងក្រោយរបស់អ្នក',
 'Reset scene — tap twice':'កំណត់ឈុតឡើងវិញ — ចុចពីរដង','Reset scene':'កំណត់ឈុតឡើងវិញ','Tap again to reset everything':'ចុចម្តងទៀតដើម្បីកំណត់ទាំងអស់ឡើងវិញ','Scene reset — Undo brings it back':'បានកំណត់ឈុតឡើងវិញ — ចុច មិនធ្វើវិញ ដើម្បីយកត្រឡប់មកវិញ',
 'Animated GIF':'GIF មានចលនា','Export animated GIF':'នាំចេញ GIF មានចលនា','Loop video (3 s)':'វីដេអូរង្វិលជុំ (៣ វិ)','Particles':'ភាគល្អិត','Amount':'បរិមាណ','Confetti':'ក្រដាសពណ៌','Sparkle':'ផ្កាយភ្លឺ','Snow':'ព្រិល','Bubbles':'ពពុះ',
 'Animated screen':'អេក្រង់មានចលនា','Add Lottie (.json)':'បន្ថែម Lottie (.json)','Try a sample':'សាកល្បងគំរូ','Back':'ត្រឡប់','Elastic':'យឺត','Bounce':'លោត','Expo':'អិចស្ប៉ូ','Small · 480 px':'តូច · 480 px','Medium · 720 px':'មធ្យម · 720 px',
 'Save project file':'រក្សាទុកឯកសារគម្រោង','Open project file':'បើកឯកសារគម្រោង','Store set':'ឈុតរូបថតហាង','Slides from my screenshots':'ស្លាយពីរូបថតរបស់ខ្ញុំ','Clear slides':'សម្អាតស្លាយ',
 'Export MP4 (frame by frame)':'នាំចេញ MP4 (ម្តងមួយស៊ុម)',
 'Welcome to ស៊ុម Suum':'សូមស្វាគមន៍មកកាន់ ស៊ុម Suum','Turn a screenshot into a polished device mockup, GIF, video or store listing. Everything stays in your browser.':'បម្លែងរូបថតអេក្រង់ទៅជាម៉ូកអាប់ឧបករណ៍ GIF វីដេអូ ឬរូបថតសម្រាប់ហាងកម្មវិធី។ អ្វីៗទាំងអស់នៅក្នុងកម្មវិធីរុករករបស់អ្នក។',
 'Add your screenshot':'បន្ថែមរូបថតអេក្រង់របស់អ្នក','Tap the + button, drop a file on the preview, or paste a link in the Screens tab. Pick a device in the Devices tab first if you like.':'ចុចប៊ូតុង + ទម្លាក់ឯកសារលើផ្ទាំងមើល ឬបិទភ្ជាប់តំណក្នុងផ្ទាំងអេក្រង់។ អ្នកអាចជ្រើសឧបករណ៍ក្នុងផ្ទាំងឧបករណ៍ជាមុន។',
 'Style it, then export':'តុបតែង រួចនាំចេញ','Use the tabs to change colours, stickers, 3D, motion and more. When you are happy, Export is at the top right.':'ប្រើផ្ទាំងដើម្បីប្តូរពណ៌ ស្ទីកគ័រ 3D ចលនា និងច្រើនទៀត។ ពេលពេញចិត្ត ចុចនាំចេញនៅខាងលើស្តាំ។',
 'Skip':'រំលង','Next':'បន្ទាប់','Done':'រួចរាល់','Try a sample scene':'សាកល្បងឈុតគំរូ','Show the guide again':'បង្ហាញការណែនាំម្តងទៀត','Sample scene loaded':'បានផ្ទុកឈុតគំរូ',
 'Device applied':'បានអនុវត្តឧបករណ៍','layout':'ប្លង់','nudge':'រុញ','focus':'មើលពេញ','undo':'មិនធ្វើវិញ','Finish applied to all devices':'បានអនុវត្តពណ៌ទៅគ្រប់ឧបករណ៍','Auto-styled from screenshot colours':'បានរចនាស្វ័យប្រវត្តិតាមពណ៌រូបថត',
 'Auto-rotate for wide screens':'បង្វិលស្វ័យប្រវត្តិសម្រាប់អេក្រង់ទទឹង',
 'When a screenshot or recording is wider than tall, its phone or tablet turns sideways':'ពេលរូបថត ឬវីដេអូអេក្រង់ទទឹងជាងកម្ពស់ ទូរស័ព្ទ ឬថេប្លេតរបស់វានឹងបង្វិលទៅផ្ដេក',
 'Keep portrait':'រក្សាបញ្ឈរ',
 'Keep landscape':'រក្សាផ្ដេក',
 'Kept as it was':'បានរក្សាដូចដើម',
 'Every device turned to landscape':'គ្រប់ឧបករណ៍បានបង្វិលទៅផ្ដេក',
 'Every device back to portrait':'គ្រប់ឧបករណ៍ត្រឡប់ទៅបញ្ឈរវិញ',
 'None of these devices turn':'គ្មានឧបករណ៍ណាមួយអាចបង្វិលបានទេ',
 'Wide screenshots turn their device to landscape':'រូបថតអេក្រង់ទទឹងនឹងបង្វិលឧបករណ៍ទៅផ្ដេក',
 'Devices keep the way they face':'ឧបករណ៍រក្សាទិសដៅដដែល',
 'Change this device':'ប្តូរឧបករណ៍នេះ',
 'Change the selected device':'ប្តូរឧបករណ៍ដែលបានជ្រើស',
 'New screen for this device':'អេក្រង់ថ្មីសម្រាប់ឧបករណ៍នេះ',
 'Put a screenshot on this device':'ដាក់រូបថតអេក្រង់លើឧបករណ៍នេះ',
 'Landscape / portrait (R)':'ផ្ដេក / បញ្ឈរ (R)',
 'Turn this device':'បង្វិលឧបករណ៍នេះ',
 'Turn to landscape (R)':'បង្វិលទៅផ្ដេក (R)',
 'Back to portrait (R)':'ត្រឡប់ទៅបញ្ឈរ (R)',
 'Duplicate this device':'ចម្លងឧបករណ៍នេះ',
 'Remove this device':'ដកឧបករណ៍នេះចេញ',
 'Selected device':'ឧបករណ៍ដែលបានជ្រើស',
 'Recent':'ថ្មីៗ',
 'Turn every device':'បង្វិលគ្រប់ឧបករណ៍',
 'Turn selected device':'បង្វិលឧបករណ៍ដែលបានជ្រើស',
 'Looks like a desktop screen':'មើលទៅដូចអេក្រង់កុំព្យូទ័រ',
 'Looks like a tablet screen':'មើលទៅដូចអេក្រង់ថេប្លេត',
 'Looks like a phone screen':'មើលទៅដូចអេក្រង់ទូរស័ព្ទ',
};
const KM_GROUP={'Phones':'ទូរស័ព្ទ','Foldables':'ទូរស័ព្ទបត់','Tablets':'ថេប្លេត','Computers':'កុំព្យូទ័រ','Wearables':'ឧបករណ៍ពាក់','Web':'គេហទំព័រ'};
const KM_RULES=[
 [/^Shot (\d+)$/,(m)=>'ឈុតថត '+m[1]],
 [/^(Text|Arrow|Badge|Highlight|Spotlight|Blur) (\d+) of (\d+)$/,(m)=>({Text:'អត្ថបទ',Arrow:'ព្រួញ',Badge:'លេខសម្គាល់',Highlight:'បន្លិច',Spotlight:'ពន្លឺផ្តោត',Blur:'ព្រិល'}[m[1]])+' '+m[2]+' ក្នុងចំណោម '+m[3]],
 [/^(Phones|Foldables|Tablets|Computers|Wearables|Web)\s+·\s+(\d+)$/i,(m)=>(KM_GROUP[m[1][0].toUpperCase()+m[1].slice(1).toLowerCase()]||m[1])+' · '+m[2]],
 [/^Landscape · device (\d+)$/,(m)=>'ផ្ដេក · ឧបករណ៍ '+m[1]],
 [/^(?:Device (\d+) turned|(\d+) devices turned|Turned) to (landscape|portrait)(?:, canvas (.+))?$/i,(m)=>(m[1]?'ឧបករណ៍ '+m[1]+' បានបង្វិល':m[2]?'ឧបករណ៍ '+m[2]+' បានបង្វិល':'បានបង្វិល')+'ទៅ'+(m[3].toLowerCase()==='landscape'?'ផ្ដេក':'បញ្ឈរ')+(m[4]?' ផ្ទាំង '+m[4]:'')],
 [/^Device (\d+) · (landscape|portrait)$/,(m)=>'ឧបករណ៍ '+m[1]+' · '+(m[2]==='landscape'?'ផ្ដេក':'បញ្ឈរ')],
 [/^Screenshot on device (\d+)$/,(m)=>'រូបថតអេក្រង់លើឧបករណ៍ '+m[1]],
 [/^(\d+) screenshots — tap one, then a device, to place it$/,(m)=>'រូបថតអេក្រង់ '+m[1]+' — ចុចមួយ រួចចុចឧបករណ៍ ដើម្បីដាក់'],
 [/^Pick a device for device (\d+)$/,(m)=>'ជ្រើសឧបករណ៍សម្រាប់ឧបករណ៍ '+m[1]],
 [/^([^·]+) only stands one way$/,(m)=>m[1]+' មានទិសដៅតែមួយ'],
 [/^Sized for ([^·]+)$/,(m)=>'ទំហំសម្រាប់ '+m[1]],
 [/^Use ([^·]+)$/,(m)=>'ប្រើ '+m[1]],
 [/^(.+?)\s+·\s+device (\d+)$/i,(m)=>m[1]+' · ឧបករណ៍ '+m[2]],
 [/^Search (\d+) devices…$/,(m)=>'ស្វែងរក '+m[1]+' ឧបករណ៍…'],
 [/^Showing on device (\d+)$/,(m)=>'កំពុងបង្ហាញលើឧបករណ៍ '+m[1]],
 [/^Screen on device (\d+)$/,(m)=>'អេក្រង់លើឧបករណ៍ '+m[1]],
 [/^· device (\d+)$/i,(m)=>'· ឧបករណ៍ '+m[1]],
 [/^Export (\d+) sizes? \(ZIP\)$/,(m)=>'នាំចេញ '+m[1]+' ទំហំ (ZIP)'],
 [/^Added (.+)$/,(m)=>'បានបន្ថែម '+m[1]],
 [/^Selected ·$/,()=>'បានជ្រើស ·'],
 [/^Look: (.+)$/,(m)=>'រូបរាង៖ '+m[1]],
 [/^Finish —$/,()=>'ពណ៌ —'],
 [/^Custom (#[0-9A-F]{6})$/i,(m)=>'ពណ៌ផ្ទាល់ខ្លួន '+m[1]],
 [/^(\d+) screenshots? added.*$/,(m)=>'បានបន្ថែមរូបថតអេក្រង់ '+m[1]],
 [/^Captured (.+) on device (\d+)$/,(m)=>'បានថត '+m[1]+' លើឧបករណ៍ '+m[2]],
 [/^Frozen onto device (\d+).*$/,(m)=>'បានក្លាយជារូបថតលើឧបករណ៍ '+m[1]],
 [/^Export size: (.+)$/,(m)=>'ទំហំនាំចេញ៖ '+m[1]],
 [/^Exported (.+)$/,(m)=>'បាននាំចេញ '+m[1]],
 [/^3D scene: (.+)$/,(m)=>'ឈុត 3D៖ '+m[1]]
];
let LANG='en';try{LANG=localStorage.getItem('fk-lang')||((navigator.language||'').toLowerCase().startsWith('km')?'km':'en')}catch(_){}
function trKm(text){
  const t=text.trim();if(!t)return null;
  if(KM[t])return text.replace(t,KM[t]);
  for(const [re,fn] of KM_RULES){const m=t.match(re);if(m)return text.replace(t,fn(m))}
  /* a pop-up made of several messages joined by " · ": translate each piece that has a translation */
  if(t.includes(' · ')){let hit=false;const out=t.split(' · ').map(p=>{const r=trKm(p);if(r!=null){hit=true;return r}return p}).join(' · ');if(hit)return text.replace(t,out)}
  return null;
}
const I18N={orig:new WeakMap(),attrs:['title','placeholder','aria-label'],busy:false,obs:null};
function i18nNode(root){
  const w=document.createTreeWalker(root,NodeFilter.SHOW_TEXT,{acceptNode:n=>{const p=n.parentNode;return p&&/^(SCRIPT|STYLE|TEXTAREA|OPTION)$/.test(p.nodeName)||p&&p.closest&&p.closest('[data-notr],svg')?NodeFilter.FILTER_REJECT:NodeFilter.FILTER_ACCEPT}});
  let n;while(n=w.nextNode()){
    if(LANG==='km'){const o=I18N.orig.has(n)?I18N.orig.get(n):n.nodeValue,k=trKm(o);I18N.orig.set(n,o);if(k!==null&&k!==n.nodeValue)n.nodeValue=k;else if(k===null)n.nodeValue=o}
    else if(I18N.orig.has(n)){n.nodeValue=I18N.orig.get(n);I18N.orig.delete(n)}
  }
  const els=root.nodeType===1?[root,...root.querySelectorAll('[title],[placeholder],[aria-label]')]:[];
  els.forEach(el=>I18N.attrs.forEach(a=>{
    if(!el.hasAttribute(a))return;const key='data-en-'+a,cur=el.getAttribute(a);
    if(LANG==='km'){const o=el.hasAttribute(key)?el.getAttribute(key):cur,k=trKm(o);el.setAttribute(key,o);el.setAttribute(a,k!==null?k:o)}
    else if(el.hasAttribute(key)){el.setAttribute(a,el.getAttribute(key));el.removeAttribute(key)}
  }));
  /* <option> labels + select placeholders */
  root.nodeType===1&&(root.nodeName==='OPTION'?[root]:[...root.querySelectorAll('option')]).forEach(op=>{
    if(LANG==='km'){const o=op.dataset.en!==undefined?op.dataset.en:op.textContent,k=trKm(o);op.dataset.en=o;if(k!==null)op.textContent=k}
    else if(op.dataset.en!==undefined){op.textContent=op.dataset.en;delete op.dataset.en}
  });
}
function applyLang(){
  document.documentElement.lang=LANG==='km'?'km':'en';
  I18N.busy=true;if(I18N.obs)I18N.obs.disconnect();
  i18nNode(document.body);
  const b=$('#lang');if(b){b.textContent=LANG==='km'?'EN':'ខ្មែរ';b.title=LANG==='km'?'Switch to English':'ប្តូរទៅភាសាខ្មែរ'}
  watchLang();I18N.busy=false;
}
function watchLang(){
  if(!I18N.obs){
    I18N.obs=new MutationObserver(recs=>{
      if(LANG!=='km')return;
      I18N.obs.disconnect();
      recs.forEach(r=>{
        if(r.type==='characterData'){I18N.orig.set(r.target,r.target.nodeValue);const k=trKm(r.target.nodeValue);if(k!==null)r.target.nodeValue=k}
        else if(r.type==='attributes'){const el=r.target,a=r.attributeName,k=trKm(el.getAttribute(a)||'');if(k!==null){el.setAttribute('data-en-'+a,el.getAttribute(a));el.setAttribute(a,k)}}
        else r.addedNodes.forEach(nd=>{if(nd.nodeType===1)i18nNode(nd);else if(nd.nodeType===3&&nd.parentNode)i18nNode(nd.parentNode)});
      });
      watchLang();
    });
  }
  I18N.obs.observe(document.body,{childList:true,subtree:true,characterData:true,attributes:true,attributeFilter:I18N.attrs});
}
$('#lang').onclick=()=>{LANG=LANG==='km'?'en':'km';try{localStorage.setItem('fk-lang',LANG)}catch(_){}applyLang();say(LANG==='km'?'ប្តូរទៅភាសាខ្មែរ':'Switched to English')};
