variable "tag" {
  type = string
}

variable "name" {
  type = string
}

variable "domains" {
  type = list(string)
}

job "jruz-io" {
  datacenters = ["ovh-gra"]
  type        = "service"

  group "app" {
    count = 1

    ephemeral_disk {
      size = 50
    }

    network {
      mode = "bridge"
      port "http" {
        to = 8080
      }
    }

    service {
      name     = var.name
      port     = "http"
      provider = "nomad"
      tags = [
        "traefik.enable=true",
        "traefik.http.routers.${var.name}.rule=${join(" || ", formatlist("Host(`%s`)", var.domains))}",
        "traefik.http.routers.${var.name}.entrypoints=websecure",
        "traefik.http.routers.${var.name}.tls.certresolver=le",
      ]

      check {
        type     = "http"
        path     = "/health.html"
        interval = "10s"
        timeout  = "5s"
      }
    }

    task "app" {
      driver = "docker"

      logs {
        max_files     = 2
        max_file_size = 10
      }

      config {
        image = "registry.jruz.io/jruz:${var.tag}"
      }

      resources {
        cpu    = 50
        memory = 64
      }
    }
  }
}
