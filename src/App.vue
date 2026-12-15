<template class="background">
  <v-app
    id="app"
    class="background"
    v-bind:class="fontType">
    <div v-if="!$route.meta.hideHeader">
      <Navbar />
    </div>
    <div
      v-bind:style="mobileMargin"
      class="background">
      <router-view />
    </div>
  </v-app>
</template>

<script>
import Navbar from '@/components/Navbar'

export default {
  components: { Navbar },
  watch: {
    $route(to, from) {
      document.title = to.title || 'Blahblahblah'
    },
  },
  computed: {
    mobileMargin() {
      if (this.isMobile) {
        return 'margin-left: 1em; margin-right: 1em'
      }
      return ''
    },
    fontType() {
      if (this.isMobile) {
        return 'mobile--font'
      }
      return ''
    },
  },
}
</script>

<style lang="scss">
.mobile--font {
  font-size: calc(1px + 3vw);
}
.text--miss {
  color: $color--chart-miss;
}
.text--graze {
  color: $color--chart-graze;
}
.text--hit {
  color: $color--chart-hit;
}
.text--crit {
  color: $color--chart-crit;
}
.earth-border {
  border: thick solid $color--earth;
}
.background {
  background: $color--background !important;
}
.circle {
  height: 30em;
  border-radius: 50%;
  float: left;
  display: block;
  margin-right: 2em;
}
.circle-mobile {
  height: 30em;
  border-radius: 50%;
  display: block;
  margin-right: auto;
  margin-left: auto;
  margin-top: 1em;
  margin-bottom: 1em;
}
</style>
