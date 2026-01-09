(ns main
  (:require ["./shaders/background.frag$default" :as frag]
            ["./shaders/background.vert$default" :as vert]
            ["regl$default" :as create-regl]))

(defn get-canvas []
  (js/document.getElementById "bg"))

(defn setup-canvas [canvas]
  (let [dpr (or js/window.devicePixelRatio 1)
        w js/window.innerWidth
        h js/window.innerHeight]
    (set! (.-width canvas) (* w dpr))
    (set! (.-height canvas) (* h dpr))
    (set! (.-style.width canvas) (str w "px"))
    (set! (.-style.height canvas) (str h "px"))))

(defn create-draw-background [regl]
  (regl #js {:vert vert
             :frag frag
             :attributes #js {:position #js #js [-1 -1
                                                  1 -1
                                                  -1  1
                                                  -1  1
                                                   1 -1
                                                   1  1]}
             :uniforms #js {:time (fn [ctx] (.-time ctx))
                            :resolution (fn [ctx]
                                          #js [(.-viewportWidth ctx)
                                               (.-viewportHeight ctx)])}
             :count 6}))

(defn init []
  (let [canvas (get-canvas)
        _ (setup-canvas canvas)
        regl (create-regl #js {:canvas canvas
                               :attributes #js {:antialias true
                                                :alpha false}})
        draw-background (create-draw-background regl)]

    (js/window.addEventListener "resize"
      (fn []
        (setup-canvas canvas)
        (regl.poll)))

    (regl.frame
      (fn [_ctx]
        (regl.clear #js {:color #js [0 0 0 1]})
        (draw-background)))))

(init)
