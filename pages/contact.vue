<template>
    <LegalPage title="Contact">
        <p>Write to <ContactEmail />.</p>
        <ul>
            <li>To remove a video, an image or a name, see first <NuxtLink to="/content-removal">what to send us</NuxtLink>.</li>
            <li>About your data, see the <NuxtLink to="/privacy">privacy policy</NuxtLink>.</li>
            <li>If a video does not work, send us its code (e.g. ABC-123).</li>
        </ul>
    </LegalPage>
</template>

<script setup>
definePageMeta({ ageGate: false });
usePageSeo({ title: 'Contact', description: 'How to contact JavVerse.', path: '/contact' });
</script>
