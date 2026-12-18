/**
 * Copyright 2018 Google Inc. All Rights Reserved.
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *     http://www.apache.org/licenses/LICENSE-2.0
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */

// If the loader is already loaded, just stop.
if (!self.define) {
  let registry = {};

  // Used for `eval` and `importScripts` where we can't get script URL by other means.
  // In both cases, it's safe to use a global var because those functions are synchronous.
  let nextDefineUri;

  const singleRequire = (uri, parentUri) => {
    uri = new URL(uri + ".js", parentUri).href;
    return registry[uri] || (
      
        new Promise(resolve => {
          if ("document" in self) {
            const script = document.createElement("script");
            script.src = uri;
            script.onload = resolve;
            document.head.appendChild(script);
          } else {
            nextDefineUri = uri;
            importScripts(uri);
            resolve();
          }
        })
      
      .then(() => {
        let promise = registry[uri];
        if (!promise) {
          throw new Error(`Module ${uri} didn’t register its module`);
        }
        return promise;
      })
    );
  };

  self.define = (depsNames, factory) => {
    const uri = nextDefineUri || ("document" in self ? document.currentScript.src : "") || location.href;
    if (registry[uri]) {
      // Module is already loading or loaded.
      return;
    }
    let exports = {};
    const require = depUri => singleRequire(depUri, uri);
    const specialDeps = {
      module: { uri },
      exports,
      require
    };
    registry[uri] = Promise.all(depsNames.map(
      depName => specialDeps[depName] || require(depName)
    )).then(deps => {
      factory(...deps);
      return exports;
    });
  };
}
define(['./workbox-afac4cd2'], (function (workbox) { 'use strict';

  self.skipWaiting();
  workbox.clientsClaim();
  /**
   * The precacheAndRoute() method efficiently caches and responds to
   * requests for URLs in the manifest.
   * See https://goo.gl/S9QRab
   */
  workbox.precacheAndRoute([{
    "url": "registerSW.js",
    "revision": "1872c500de691dce40960bb85481de07"
  }, {
    "url": "pwa-maskable-512x512.png",
    "revision": "4f29c5fbd598cf8aee39635fb3623345"
  }, {
    "url": "pwa-512x512.png",
    "revision": "ecd4daeba303ee45e822f19e96a64210"
  }, {
    "url": "pwa-192x192.png",
    "revision": "6900284598673cbf58454d569a8bcbf0"
  }, {
    "url": "index.html",
    "revision": "4d0a67ccddd1681f6221153b430081f6"
  }, {
    "url": "icon.svg",
    "revision": "a3640504990a1d10989b1adb508adf0f"
  }, {
    "url": "apple-touch-icon.png",
    "revision": "a193b7f2d41e3f53d409caae0926339a"
  }, {
    "url": "assets/index-Dh_q9d8c.css",
    "revision": null
  }, {
    "url": "assets/index-CoIGDNWg.js",
    "revision": null
  }, {
    "url": "assets/aistudio/EDIT_20261214_225244_1bb9e3b5.png",
    "revision": null
  }, {
    "url": "assets/aistudio/EDIT_20261214_225230_8f473a94.png",
    "revision": null
  }, {
    "url": "assets/aistudio/404_e61623cb.png",
    "revision": null
  }, {
    "url": "assets/aistudio/404_72052e63.png",
    "revision": null
  }, {
    "url": "apple-touch-icon.png",
    "revision": "a193b7f2d41e3f53d409caae0926339a"
  }, {
    "url": "icon.svg",
    "revision": "a3640504990a1d10989b1adb508adf0f"
  }, {
    "url": "pwa-192x192.png",
    "revision": "6900284598673cbf58454d569a8bcbf0"
  }, {
    "url": "pwa-512x512.png",
    "revision": "ecd4daeba303ee45e822f19e96a64210"
  }, {
    "url": "pwa-maskable-512x512.png",
    "revision": "4f29c5fbd598cf8aee39635fb3623345"
  }, {
    "url": "manifest.webmanifest",
    "revision": "d735cc31304a69a9173e7b8f950c76cc"
  }], {});
  workbox.cleanupOutdatedCaches();
  workbox.registerRoute(new workbox.NavigationRoute(workbox.createHandlerBoundToURL("index.html")));
  workbox.registerRoute(/^https:\/\/fonts\.googleapis\.com\/.*/i, new workbox.CacheFirst({
    "cacheName": "google-fonts-cache",
    plugins: [new workbox.ExpirationPlugin({
      maxEntries: 10,
      maxAgeSeconds: 31536000
    }), new workbox.CacheableResponsePlugin({
      statuses: [0, 200]
    })]
  }), 'GET');
  workbox.registerRoute(/^https:\/\/fonts\.gstatic\.com\/.*/i, new workbox.CacheFirst({
    "cacheName": "gstatic-fonts-cache",
    plugins: [new workbox.ExpirationPlugin({
      maxEntries: 10,
      maxAgeSeconds: 31536000
    }), new workbox.CacheableResponsePlugin({
      statuses: [0, 200]
    })]
  }), 'GET');

}));
