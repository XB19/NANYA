package com.nanya.gestion.config;

import org.springframework.stereotype.Controller;
import org.springframework.web.bind.annotation.GetMapping;

/** Renvoie index.html pour les routes de l'interface React (navigation côté client). */
@Controller
public class SpaForwardController {

    @GetMapping({"/", "/{path:^(?!api|actuator|assets)[^\\.]*}", "/{path:^(?!api|actuator|assets)[^\\.]*}/**"})
    public String forward() {
        return "forward:/index.html";
    }
}
