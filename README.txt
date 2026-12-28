KREATIFAN / Company profile v3

Extract and open index.html. All seven pages are real HTML documents with local navigation. No npm install or local server required. Plus Jakarta Sans loads via Google Fonts when connected; Arial is the fallback offline (font files not bundled). For deployment use the public HTML, CSS, JS and assets only. Keep Project Context private. See DESIGN.md for visual guidelines.

VIDEO PROFIL & PITCHING
Video di index.html#video memakai assets/pitch.mp4 dan assets/pitch-poster.jpg. Jika video diganti, sesuaikan durasi dan gambar pratinjau. Setiap video harus berdurasi kurang dari 5 menit.

BRAND
Use purple for creator-facing content and blue for supporter-facing content. Choose by intended audience, even on a different role’s page. All four homepage tour steps address supporters.
assets/mark.png, wordmark.png, logo.png were cropped from the image supplied by the project owner. The actual dominant blue is #214DCA and purple #9D5BDF. Replace these image files to update branding. Theme variables are at the top of styles.css. Creator uses a darker purple for button contrast.

3D
assets/helping-hand.glb is a real original procedural sculptural hand mesh. hand-data.js embeds the same GLB bytes to avoid file:// fetch restrictions. hand.js parses GLB and renders the mesh with WebGL, linked to scroll/tour controls on anti-mangkrak.html. This is a stylised model, not a photorealistic rigged human hand. The phone is CSS 3D, not a GLB model. For a new hand GLB, update hand-data.js with its base64 representation (the renderer supports one mesh primitive with positions, normals and triangle indices). If WebGL is unavailable, the page uses animated PNG renders generated from the same GLB mesh. Scroll drives the handoff on desktop and mobile. Reduced motion and very short windows use manual chapter controls.

The campaign cards, metrics, interface previews and payment information are fictional demonstration content based on the existing design. No actual donations or auctions take place. The prototypes run directly in the site.

References: Traveloka partnership (separate audience journey), Kickstarter discover and creator pages (product discovery), Why Zero (scroll-based narrative). These are inspiration only, not copied code or assets.
