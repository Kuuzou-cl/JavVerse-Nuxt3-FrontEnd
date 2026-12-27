<template>
    <LegalPage title="Privacy policy" updated="December 27, 2026">
        <p>JavVerse has no user accounts and does not ask for your name or email to watch videos. This is the data involved.</p>

        <h2>Data in your browser</h2>
        <p>We set four cookies:</p>
        <ul>
            <li><strong>adult</strong>: remembers that you said you are an adult. It lasts one year.</li>
            <li>
                <strong>history</strong>: the last 100 videos you opened, for the <NuxtLink to="/history/1">history</NuxtLink> and the
                recommendations. It is kept in your browser, which sends it to our server with each page so that it can show those lists; we
                do not store it. It lasts one year from your last visit.
            </li>
            <li>
                <strong>progress</strong>: how far you watched each of the last 100 videos you played, to go on from there, for “Continue
                watching” and for the bar on the covers. It is kept and sent like the history, and we do not store it either. It lasts one
                year from your last visit.
            </li>
            <li>
                <strong>favorites</strong>: the videos you add to your <NuxtLink to="/favorites/1">favorites</NuxtLink>, up to 300. It is
                kept and sent like the history, and we do not store it either. It lasts one year from your last visit.
            </li>
        </ul>
        <p>
            Your browser also keeps which videos you opened in the last 24 hours (<strong>views</strong>, in its local storage), so that we
            count each one only once. That list is not sent to us.
        </p>
        <p>You can delete all of it at any time in the settings of your browser.</p>

        <h2>Data on our server</h2>
        <ul>
            <li>
                Access logs: IP address, date, address of the page (which includes what you search for, and what you type in the search box, sent as you type to
                suggest results), the page you came from and browser.
                They are used to keep the site working and safe, and are deleted after about 14 days.
            </li>
            <li>Number of times each video is opened, with the date. It is not linked to you or to your IP address.</li>
            <li>
                Visit statistics: the pages you open and how long you see them, the links you click, whether you play the video, the site you
                came from, your country, region and city (worked out from your IP address), and your browser, system, device type, screen size
                and language. We measure this ourselves, with <strong>Umami</strong> on our own server: it sets no cookies, no other company
                receives the data, and neither your IP address nor what you type in the search box is kept in it. To tell visits apart it
                uses a code made from your IP address and browser, which changes every month.
            </li>
        </ul>

        <h2>Other companies</h2>
        <p>Parts of the pages come from other companies, which receive your IP address and browser data and may set their own cookies:</p>
        <ul>
            <li><strong>Bunny.net</strong>, which hosts the images and the video player.</li>
            <li><strong>ExoClick</strong>, which serves the advertising. If an ad blocker stops its requests, our server asks for the ad and passes on your IP address and browser data.</li>
        </ul>
        <p>Neither the player nor the ads load until you accept the age notice. See the privacy policies of those companies for what they do with the data.</p>

        <h2>Your rights</h2>
        <p>
            Depending on where you live, you may have the right to see, correct or delete your data, or to object to its use. Write to
            <ContactEmail />. If you write to us, we use your address only to answer you.
        </p>

        <h2>Minors</h2>
        <p>This site is not for minors and we do not knowingly collect data from them.</p>
    </LegalPage>
</template>

<script setup>
definePageMeta({ ageGate: false });
usePageSeo({ title: 'Privacy policy', description: 'What data JavVerse uses, which cookies it sets and which other companies take part.', path: '/privacy' });
</script>
