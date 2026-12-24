<template>
    <LegalPage title="Terms of use" updated="December 19, 2026">
        <p>These terms apply to everyone who uses JavVerse (javverse.watch). If you do not accept them, do not use the site.</p>

        <h2>Adults only</h2>
        <p>
            This site has sexually explicit material. You may only use it if you are at least 18 years old, or the age of
            majority where you live if it is higher, and if such material is legal where you are. Do not let minors see it.
        </p>

        <h2>Use of the site</h2>
        <ul>
            <li>The videos are for your personal, private viewing.</li>
            <li>Do not copy, sell or publish again the content of the site.</li>
            <li>Do not attack or overload the site, or use automated tools to download its content.</li>
        </ul>

        <h2>Content we do not allow</h2>
        <p>
            We do not accept material with anyone under 18, or recorded or published without the consent of the people in it.
            If you think you have found any, <NuxtLink to="/content-removal">tell us</NuxtLink> and we will deal with it before anything else.
        </p>

        <h2>Copyright</h2>
        <p>
            The videos, images and names belong to their owners. If something here infringes your rights, see
            <NuxtLink to="/content-removal">how to ask for its removal</NuxtLink>.
        </p>

        <h2>Advertising and other sites</h2>
        <p>The site shows advertising from other companies, with links to sites that we do not control and are not responsible for.</p>

        <h2>No warranty</h2>
        <p>
            The site is free and offered as it is. We do not promise that it will always work, or that its information has no
            mistakes. As far as the law allows, we are not liable for damage that comes from using it.
        </p>

        <h2>Changes</h2>
        <p>We may change the site and these terms. The date above says when they last changed.</p>

        <h2>Contact</h2>
        <p>Questions about these terms: <ContactEmail />.</p>
    </LegalPage>
</template>

<script setup>
definePageMeta({ ageGate: false });
usePageSeo({ title: 'Terms of use', description: 'The terms for using JavVerse, an adults-only site.', path: '/terms' });
</script>
