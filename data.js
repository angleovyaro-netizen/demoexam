/* Данные мастера: переменные варианта, адресация, задания трёх модулей.
   Плейсхолдеры вида {{KEY}} и {{KEY.ip|net|mask|pfx}} подставляются из
   редактора «Мой вариант». Синтаксис Jinja/Ansible с пробелами внутри
   фигурных скобок ({% ... %}, {{ x }}) на подстановку не влияет. */

var HOSTS = [
  ['ISP', 'isp'], ['HQ-RTR', 'hq-rtr'], ['BR-RTR', 'br-rtr'],
  ['HQ-SRV', 'hq-srv'], ['BR-SRV', 'br-srv'], ['HQ-CLI', 'hq-cli']
];
var ALL6 = HOSTS.map(function (h) { return h[0]; });
var SRVS = ['HQ-SRV', 'BR-SRV'];
var RTRS = ['HQ-RTR', 'BR-RTR'];

function hsteps(text, tail) {
  return HOSTS.map(function (h) {
    return { dev: h[0], text: text, cmd: 'hostnamectl set-hostname ' + h[1] + '.{{DOMAIN}}' + (tail ? '\n' + tail : '') };
  });
}
function alldev(text, cmd) {
  return ALL6.map(function (d) { return { dev: d, text: text, cmd: cmd }; });
}

window.DX_VARS = [
  { k: 'DOMAIN', group: 'Общее', label: 'Домен и DNS-суффикс', type: 'text', def: 'au-team.irpo' },
  { k: 'REALM', group: 'Общее', label: 'Kerberos REALM (заглавами)', type: 'text', def: 'AU-TEAM.IRPO' },
  { k: 'NETBIOS', group: 'Общее', label: 'NetBIOS-имя домена', type: 'text', def: 'AU-TEAM' },
  { k: 'PASS', group: 'Общее', label: 'Пароль из условия', type: 'text', def: 'P@ssw0rd' },
  { k: 'TZ', group: 'Общее', label: 'Часовой пояс', type: 'text', def: 'Europe/Moscow' },
  { k: 'SSH_PORT', group: 'Общее', label: 'Порт SSH на серверах', type: 'int', def: '2026' },
  { k: 'EXT_DNS', group: 'Общее', label: 'Внешний DNS (forwarder)', type: 'ip', def: '77.88.8.8' },
  { k: 'NTP_POOL', group: 'Общее', label: 'Внешний NTP-пул', type: 'text', def: 'ntp.ru' },
  { k: 'OSPF_AREA', group: 'Общее', label: 'Зона OSPF', type: 'text', def: '0' },

  { k: 'VLAN_SRV', group: 'VLAN', label: 'VLAN серверов HQ (HQ-SRV)', type: 'int', def: '100' },
  { k: 'VLAN_CLI', group: 'VLAN', label: 'VLAN клиентов HQ (HQ-CLI)', type: 'int', def: '200' },
  { k: 'VLAN_MGT', group: 'VLAN', label: 'VLAN управления', type: 'int', def: '999' },

  { k: 'ISP_HQ', group: 'Каналы провайдера', label: 'ISP → HQ-RTR (адрес на ISP)', type: 'cidr', def: '172.16.1.1/28' },
  { k: 'ISP_BR', group: 'Каналы провайдера', label: 'ISP → BR-RTR (адрес на ISP)', type: 'cidr', def: '172.16.2.1/28' },
  { k: 'HQ_RTR_WAN', group: 'Каналы провайдера', label: 'HQ-RTR, интерфейс к ISP', type: 'cidr', def: '172.16.1.2/28' },
  { k: 'BR_RTR_WAN', group: 'Каналы провайдера', label: 'BR-RTR, интерфейс к ISP', type: 'cidr', def: '172.16.2.2/28' },

  { k: 'HQ_RTR_V100', group: 'Сайт HQ', label: 'HQ-RTR, VLAN ' + 'VLAN_SRV', type: 'cidr', def: '192.168.100.1/27' },
  { k: 'HQ_RTR_V200', group: 'Сайт HQ', label: 'HQ-RTR, VLAN клиентов', type: 'cidr', def: '192.168.200.1/27' },
  { k: 'HQ_RTR_V999', group: 'Сайт HQ', label: 'HQ-RTR, VLAN управления', type: 'cidr', def: '192.168.99.1/29' },
  { k: 'HQ_SRV', group: 'Сайт HQ', label: 'HQ-SRV', type: 'cidr', def: '192.168.100.2/27' },
  { k: 'HQ_CLI', group: 'Сайт HQ', label: 'HQ-CLI (адрес из DHCP)', type: 'cidr', def: '192.168.200.10/27' },
  { k: 'DHCP_FROM', group: 'Сайт HQ', label: 'DHCP, начало пула', type: 'ip', def: '192.168.200.10' },
  { k: 'DHCP_TO', group: 'Сайт HQ', label: 'DHCP, конец пула', type: 'ip', def: '192.168.200.30' },

  { k: 'BR_RTR_LAN', group: 'Сайт BR', label: 'BR-RTR, интерфейс к BR-SRV', type: 'cidr', def: '192.168.20.1/28' },
  { k: 'BR_SRV', group: 'Сайт BR', label: 'BR-SRV', type: 'cidr', def: '192.168.20.2/28' },

  { k: 'GRE_HQ', group: 'Туннели', label: 'GRE на HQ-RTR', type: 'cidr', def: '10.0.0.1/30' },
  { k: 'GRE_BR', group: 'Туннели', label: 'GRE на BR-RTR', type: 'cidr', def: '10.0.0.2/30' },
  { k: 'WG_HQ', group: 'Туннели', label: 'WireGuard на HQ-RTR', type: 'cidr', def: '10.10.0.1/30' },
  { k: 'WG_BR', group: 'Туннели', label: 'WireGuard на BR-RTR', type: 'cidr', def: '10.10.0.2/30' },
  { k: 'RID_HQ', group: 'Туннели', label: 'OSPF router-id HQ-RTR', type: 'ip', def: '1.1.1.1' },
  { k: 'RID_BR', group: 'Туннели', label: 'OSPF router-id BR-RTR', type: 'ip', def: '2.2.2.2' },

  { k: 'IF_ISP_WAN', group: 'Имена интерфейсов', label: 'ISP: вверх (DHCP)', type: 'text', def: 'ens18' },
  { k: 'IF_ISP_HQ', group: 'Имена интерфейсов', label: 'ISP: к HQ-RTR', type: 'text', def: 'ens19' },
  { k: 'IF_ISP_BR', group: 'Имена интерфейсов', label: 'ISP: к BR-RTR', type: 'text', def: 'ens20' },
  { k: 'IF_HQRTR_WAN', group: 'Имена интерфейсов', label: 'HQ-RTR: к ISP', type: 'text', def: 'ens18' },
  { k: 'IF_HQRTR_LAN', group: 'Имена интерфейсов', label: 'HQ-RTR: транк в HQ (VLAN)', type: 'text', def: 'ens19' },
  { k: 'IF_BRRTR_WAN', group: 'Имена интерфейсов', label: 'BR-RTR: к ISP', type: 'text', def: 'ens18' },
  { k: 'IF_BRRTR_LAN', group: 'Имена интерфейсов', label: 'BR-RTR: к BR-SRV', type: 'text', def: 'ens19' },
  { k: 'IF_HQSRV', group: 'Имена интерфейсов', label: 'HQ-SRV: интерфейс', type: 'text', def: 'ens18' },
  { k: 'IF_BRSRV', group: 'Имена интерфейсов', label: 'BR-SRV: интерфейс', type: 'text', def: 'ens18' },
  { k: 'IF_HQCLI', group: 'Имена интерфейсов', label: 'HQ-CLI: интерфейс', type: 'text', def: 'ens18' }
];

window.DX_MODULES = {
  1: { title: 'Модуль 1 — Настройка сетевой инфраструктуры', short: 'Модуль 1 · сеть', meta: '≈ 1 час · 25–27 баллов · 11 заданий', },
  2: { title: 'Модуль 2 — Организация сетевого администрирования', short: 'Модуль 2 · ОС и сервисы', meta: '≈ 1,5 часа · 24 балла · 11 заданий' },
  3: { title: 'Модуль 3 — Эксплуатация объектов сетевой инфраструктуры', short: 'Модуль 3 · эксплуатация', meta: '≈ 1,5 часа · 24 балла · 8 заданий (только ДЭ ПУ)' }
};

window.DX_ADDR = [
  ['ISP', '{{IF_ISP_WAN}}', 'DHCP', 'DHCP', '—', 'выход в интернет'],
  ['ISP', '{{IF_ISP_HQ}}', '{{ISP_HQ.ip}}', '{{ISP_HQ.mask}}', '—', 'канал до HQ-RTR'],
  ['ISP', '{{IF_ISP_BR}}', '{{ISP_BR.ip}}', '{{ISP_BR.mask}}', '—', 'канал до BR-RTR'],
  ['HQ-RTR', '{{IF_HQRTR_WAN}}', '{{HQ_RTR_WAN.ip}}', '{{HQ_RTR_WAN.mask}}', '—', 'шлюз в интернет для HQ'],
  ['HQ-RTR', '{{IF_HQRTR_LAN}}.{{VLAN_SRV}}', '{{HQ_RTR_V100.ip}}', '{{HQ_RTR_V100.mask}}', '{{VLAN_SRV}}', 'серверы HQ'],
  ['HQ-RTR', '{{IF_HQRTR_LAN}}.{{VLAN_CLI}}', '{{HQ_RTR_V200.ip}}', '{{HQ_RTR_V200.mask}}', '{{VLAN_CLI}}', 'клиенты HQ, DHCP-сервер'],
  ['HQ-RTR', '{{IF_HQRTR_LAN}}.{{VLAN_MGT}}', '{{HQ_RTR_V999.ip}}', '{{HQ_RTR_V999.mask}}', '{{VLAN_MGT}}', 'управление'],
  ['HQ-RTR', 'gre1', '{{GRE_HQ.ip}}', '{{GRE_HQ.mask}}', '—', 'туннель до BR-RTR'],
  ['BR-RTR', '{{IF_BRRTR_WAN}}', '{{BR_RTR_WAN.ip}}', '{{BR_RTR_WAN.mask}}', '—', 'шлюз в интернет для BR'],
  ['BR-RTR', '{{IF_BRRTR_LAN}}', '{{BR_RTR_LAN.ip}}', '{{BR_RTR_LAN.mask}}', '—', 'сервер BR'],
  ['BR-RTR', 'gre1', '{{GRE_BR.ip}}', '{{GRE_BR.mask}}', '—', 'туннель до HQ-RTR'],
  ['HQ-SRV', '{{IF_HQSRV}}', '{{HQ_SRV.ip}}', '{{HQ_SRV.mask}}', '{{VLAN_SRV}}', 'DNS, веб, RAID, NFS, мониторинг'],
  ['BR-SRV', '{{IF_BRSRV}}', '{{BR_SRV.ip}}', '{{BR_SRV.mask}}', '—', 'контроллер домена, Docker'],
  ['HQ-CLI', '{{IF_HQCLI}}', '{{HQ_CLI.ip}}', '{{HQ_CLI.mask}}', '{{VLAN_CLI}}', 'рабочая станция, DHCP-клиент']
];

window.DX_TASKS = [];

/* ==================== МОДУЛЬ 1 ==================== */

window.DX_TASKS.push(
  {
    module: 1, num: 1, title: 'Имена хостов на всех узлах', devices: ALL6, time: '5 мин',
    why: 'Каждый узел должен иметь FQDN вида имя.домен. Эксперт проверяет это первой командой, а без корректного имени не заведутся Samba AD и сертификаты. В ALT hostnamectl пишет имя в /etc/hostname и применяет сразу; exec bash обновляет приглашение оболочки без перелогина.',
    steps: hsteps('Задать полное имя узла', 'exec bash'),
    check: [
      { dev: 'любой узел', cmd: 'hostname -f', expect: 'выводится полное имя, например hq-rtr.{{DOMAIN}}' },
      { dev: 'любой узел', cmd: 'cat /etc/hostname', expect: 'то же имя' }
    ],
    report: [{ req: 'пункт отчёта по именам', cmd: 'hostname -f' }],
    pitfall: 'Имя задают без доменной части (просто HQ-RTR) — тогда Kerberos/Samba при провизионировании ругается на не-FQDN. Ещё ошибка: hostnamectl выполнили, но не сделали exec bash, и в отчёт попадает старый prompt.'
  },
  {
    module: 1, num: 2, title: 'IP-адресация по VLSM', devices: ['ISP', 'HQ-RTR', 'BR-RTR', 'HQ-SRV', 'BR-SRV', 'HQ-CLI'], time: '12 мин',
    why: 'VLSM — нарезка сети подсетями разной ёмкости: не берём /24 «на всякий случай», а подбираем маску по числу хостов. Таблица адресов в отчёте обязательна, поэтому адреса сначала выписываем, потом настраиваем. В ALT Linux два равноправных способа: файлы /etc/net/ifaces (классика дистрибутива) и nmcli, если стоит NetworkManager.',
    steps: [
      {
        dev: 'ISP', text: 'WAN — получить адрес по DHCP',
        cmd: {
          alt: 'rm -rf /etc/net/ifaces/{{IF_ISP_WAN}}\nmkdir -p /etc/net/ifaces/{{IF_ISP_WAN}}\necho "TYPE=eth" > /etc/net/ifaces/{{IF_ISP_WAN}}/options\necho "dhcp" > /etc/net/ifaces/{{IF_ISP_WAN}}/ipv4address\nsystemctl restart network',
          nm: 'nmcli con mod "{{IF_ISP_WAN}}" ipv4.method auto\nnmcli con up "{{IF_ISP_WAN}}"'
        }
      },
      {
        dev: 'ISP', text: 'Канал в сторону HQ-RTR',
        cmd: {
          alt: 'mkdir -p /etc/net/ifaces/{{IF_ISP_HQ}}\necho "TYPE=eth" > /etc/net/ifaces/{{IF_ISP_HQ}}/options\necho "{{ISP_HQ}}" > /etc/net/ifaces/{{IF_ISP_HQ}}/ipv4address\nsystemctl restart network',
          nm: 'nmcli con mod "{{IF_ISP_HQ}}" ipv4.addresses {{ISP_HQ}} ipv4.method manual\nnmcli con up "{{IF_ISP_HQ}}"'
        }
      },
      {
        dev: 'ISP', text: 'Канал в сторону BR-RTR',
        cmd: {
          alt: 'mkdir -p /etc/net/ifaces/{{IF_ISP_BR}}\necho "TYPE=eth" > /etc/net/ifaces/{{IF_ISP_BR}}/options\necho "{{ISP_BR}}" > /etc/net/ifaces/{{IF_ISP_BR}}/ipv4address\nsystemctl restart network',
          nm: 'nmcli con mod "{{IF_ISP_BR}}" ipv4.addresses {{ISP_BR}} ipv4.method manual\nnmcli con up "{{IF_ISP_BR}}"'
        }
      },
      {
        dev: 'HQ-RTR', text: 'WAN-интерфейс: адрес, шлюз по умолчанию, DNS',
        cmd: {
          alt: 'rm -rf /etc/net/ifaces/{{IF_HQRTR_WAN}}\nmkdir -p /etc/net/ifaces/{{IF_HQRTR_WAN}}\necho "TYPE=eth" > /etc/net/ifaces/{{IF_HQRTR_WAN}}/options\necho "{{HQ_RTR_WAN}}" > /etc/net/ifaces/{{IF_HQRTR_WAN}}/ipv4address\necho "default via {{ISP_HQ.ip}}" > /etc/net/ifaces/{{IF_HQRTR_WAN}}/ipv4route\necho "nameserver {{EXT_DNS}}" > /etc/net/ifaces/{{IF_HQRTR_WAN}}/resolv.conf\nsystemctl restart network',
          nm: 'nmcli con mod "{{IF_HQRTR_WAN}}" ipv4.addresses {{HQ_RTR_WAN}} ipv4.gateway {{ISP_HQ.ip}} ipv4.dns "{{EXT_DNS}}" ipv4.method manual\nnmcli con up "{{IF_HQRTR_WAN}}"'
        }
      },
      {
        dev: 'BR-RTR', text: 'WAN-интерфейс: адрес, шлюз, DNS',
        cmd: {
          alt: 'rm -rf /etc/net/ifaces/{{IF_BRRTR_WAN}}\nmkdir -p /etc/net/ifaces/{{IF_BRRTR_WAN}}\necho "TYPE=eth" > /etc/net/ifaces/{{IF_BRRTR_WAN}}/options\necho "{{BR_RTR_WAN}}" > /etc/net/ifaces/{{IF_BRRTR_WAN}}/ipv4address\necho "default via {{ISP_BR.ip}}" > /etc/net/ifaces/{{IF_BRRTR_WAN}}/ipv4route\necho "nameserver {{EXT_DNS}}" > /etc/net/ifaces/{{IF_BRRTR_WAN}}/resolv.conf\nsystemctl restart network',
          nm: 'nmcli con mod "{{IF_BRRTR_WAN}}" ipv4.addresses {{BR_RTR_WAN}} ipv4.gateway {{ISP_BR.ip}} ipv4.dns "{{EXT_DNS}}" ipv4.method manual\nnmcli con up "{{IF_BRRTR_WAN}}"'
        }
      },
      {
        dev: 'BR-RTR', text: 'Внутренний интерфейс к BR-SRV',
        cmd: {
          alt: 'mkdir -p /etc/net/ifaces/{{IF_BRRTR_LAN}}\necho "TYPE=eth" > /etc/net/ifaces/{{IF_BRRTR_LAN}}/options\necho "{{BR_RTR_LAN}}" > /etc/net/ifaces/{{IF_BRRTR_LAN}}/ipv4address\nsystemctl restart network',
          nm: 'nmcli con mod "{{IF_BRRTR_LAN}}" ipv4.addresses {{BR_RTR_LAN}} ipv4.method manual\nnmcli con up "{{IF_BRRTR_LAN}}"'
        }
      },
      {
        dev: 'HQ-SRV', text: 'Адрес в VLAN серверов, шлюз на HQ-RTR, DNS на себя',
        cmd: {
          alt: 'rm -rf /etc/net/ifaces/{{IF_HQSRV}}\nmkdir -p /etc/net/ifaces/{{IF_HQSRV}}\necho "TYPE=eth" > /etc/net/ifaces/{{IF_HQSRV}}/options\necho "{{HQ_SRV}}" > /etc/net/ifaces/{{IF_HQSRV}}/ipv4address\necho "default via {{HQ_RTR_V100.ip}}" > /etc/net/ifaces/{{IF_HQSRV}}/ipv4route\necho "nameserver {{HQ_SRV.ip}}" > /etc/net/ifaces/{{IF_HQSRV}}/resolv.conf\nsystemctl restart network',
          nm: 'nmcli con mod "{{IF_HQSRV}}" ipv4.addresses {{HQ_SRV}} ipv4.gateway {{HQ_RTR_V100.ip}} ipv4.dns "{{HQ_SRV.ip}}" ipv4.method manual\nnmcli con up "{{IF_HQSRV}}"'
        },
        note: 'Если сервер сам крутит DNS (BIND или Samba AD), в resolv.conf указываем 127.0.0.1 — иначе будут долгие таймауты при разборе имён.'
      },
      {
        dev: 'BR-SRV', text: 'Адрес в сети BR, шлюз на BR-RTR',
        cmd: {
          alt: 'rm -rf /etc/net/ifaces/{{IF_BRSRV}}\nmkdir -p /etc/net/ifaces/{{IF_BRSRV}}\necho "TYPE=eth" > /etc/net/ifaces/{{IF_BRSRV}}/options\necho "{{BR_SRV}}" > /etc/net/ifaces/{{IF_BRSRV}}/ipv4address\necho "default via {{BR_RTR_LAN.ip}}" > /etc/net/ifaces/{{IF_BRSRV}}/ipv4route\necho "nameserver {{EXT_DNS}}" > /etc/net/ifaces/{{IF_BRSRV}}/resolv.conf\nsystemctl restart network',
          nm: 'nmcli con mod "{{IF_BRSRV}}" ipv4.addresses {{BR_SRV}} ipv4.gateway {{BR_RTR_LAN.ip}} ipv4.dns "{{EXT_DNS}}" ipv4.method manual\nnmcli con up "{{IF_BRSRV}}"'
        }
      },
      {
        dev: 'HQ-CLI', text: 'Клиент — пока в DHCP, адрес придёт в задании 9',
        cmd: {
          alt: 'echo "dhcp" > /etc/net/ifaces/{{IF_HQCLI}}/ipv4address\nsystemctl restart network',
          nm: 'nmcli con mod "{{IF_HQCLI}}" ipv4.method auto\nnmcli con up "{{IF_HQCLI}}"'
        }
      }
    ],
    check: [
      { dev: 'любой узел', cmd: 'ip -c -br a', expect: 'интерфейсы UP, адреса соответствуют таблице' },
      { dev: 'HQ-RTR', cmd: 'ip route', expect: 'есть default via {{ISP_HQ.ip}}' },
      { dev: 'HQ-RTR', cmd: 'ping -c3 {{ISP_HQ.ip}}', expect: '0% потерь' }
    ],
    report: [{ req: 'адресация', cmd: 'ip -c -br a\nip route' }],
    pitfall: 'Маска меньше, чем нужно под число хостов: в /29 поместится только 6 адресов, а клиентов 10. Проверять по формуле 2^n − 2. Вторая ошибка — забыть default route на роутере: пинг внутри сети есть, в интернет нет.'
  },
  {
    module: 1, num: 3, title: 'Учётные записи sshuser и net_admin', devices: RTRS.concat(SRVS), time: '6 мин',
    why: 'Под экзаменом проверяют разделение ролей: на серверах работает sshuser (ему потом поднимут SSH на нестандартный порт), на маршрутизаторах — net_admin. Обоих добавляют в группу wheel (в ALT это право на su/sudo) и выдают NOPASSWD-sudo, чтобы скрипты отчёта проходили без ввода пароля.',
    steps: [
      {
        dev: 'HQ-SRV', text: 'Пользователь с UID из года экзамена',
        cmd: 'useradd -u {{SSH_PORT}} -m -s /bin/bash sshuser\necho "sshuser:{{PASS}}" | chpasswd\nusermod -aG wheel sshuser\necho "sshuser ALL=(ALL:ALL) NOPASSWD: ALL" > /etc/sudoers.d/sshuser\nchmod 440 /etc/sudoers.d/sshuser'
      },
      {
        dev: 'BR-SRV', text: 'Тот же пользователь',
        cmd: 'useradd -u {{SSH_PORT}} -m -s /bin/bash sshuser\necho "sshuser:{{PASS}}" | chpasswd\nusermod -aG wheel sshuser\necho "sshuser ALL=(ALL:ALL) NOPASSWD: ALL" > /etc/sudoers.d/sshuser\nchmod 440 /etc/sudoers.d/sshuser'
      },
      {
        dev: 'HQ-RTR', text: 'Сетевой администратор',
        cmd: 'useradd -m -s /bin/bash net_admin\necho "net_admin:{{PASS}}" | chpasswd\nusermod -aG wheel net_admin\necho "net_admin ALL=(ALL:ALL) NOPASSWD: ALL" > /etc/sudoers.d/net_admin\nchmod 440 /etc/sudoers.d/net_admin'
      },
      {
        dev: 'BR-RTR', text: 'Сетевой администратор',
        cmd: 'useradd -m -s /bin/bash net_admin\necho "net_admin:{{PASS}}" | chpasswd\nusermod -aG wheel net_admin\necho "net_admin ALL=(ALL:ALL) NOPASSWD: ALL" > /etc/sudoers.d/net_admin\nchmod 440 /etc/sudoers.d/net_admin'
      }
    ],
    check: [
      { dev: 'HQ-SRV', cmd: 'id sshuser', expect: 'uid={{SSH_PORT}}(sshuser) ... groups=...,wheel' },
      { dev: 'HQ-RTR', cmd: 'sudo -l -U net_admin', expect: '(ALL) NOPASSWD: ALL' }
    ],
    report: [{ req: 'пользователи', cmd: 'id sshuser\nid net_admin' }],
    pitfall: 'Файл в /etc/sudoers.d/ без chmod 440 или с точкой в имени (sshuser.tmp) — sudo его игнорирует либо ломается. Правка /etc/sudoers руками без visudo иногда полностью отбирает sudo на машине.'
  },
  {
    module: 1, num: 4, title: 'VLAN на HQ-RTR (router-on-a-stick)', devices: ['HQ-RTR', 'HQ-SRV'], time: '8 мин',
    why: 'Один физический интерфейс HQ-RTR несёт несколько логических сетей: на нём поднимаются подынтерфейсы с тегами 802.1Q. HQ-RTR при этом и есть «роутер на палочке» — он маршрутизирует трафик между VLAN. На стенде без управляемого коммутатора теги разводит гипервизор (в Proxmox — VLAN Tag на адаптере ВМ).',
    steps: [
      {
        dev: 'HQ-RTR', text: 'Поднять транк-интерфейс',
        cmd: {
          alt: 'mkdir -p /etc/net/ifaces/{{IF_HQRTR_LAN}}\necho "TYPE=eth" > /etc/net/ifaces/{{IF_HQRTR_LAN}}/options\nip link set {{IF_HQRTR_LAN}} up',
          nm: 'nmcli con mod "{{IF_HQRTR_LAN}}" ipv4.method disabled connection.autoconnect yes\nnmcli con up "{{IF_HQRTR_LAN}}"'
        }
      },
      {
        dev: 'HQ-RTR', text: 'VLAN серверов',
        cmd: {
          alt: 'mkdir -p /etc/net/ifaces/{{IF_HQRTR_LAN}}.{{VLAN_SRV}}\nprintf "TYPE=vlan\\nHOST={{IF_HQRTR_LAN}}\\nVID={{VLAN_SRV}}\\n" > /etc/net/ifaces/{{IF_HQRTR_LAN}}.{{VLAN_SRV}}/options\necho "{{HQ_RTR_V100}}" > /etc/net/ifaces/{{IF_HQRTR_LAN}}.{{VLAN_SRV}}/ipv4address',
          nm: 'nmcli con add type vlan con-name vlan{{VLAN_SRV}} dev {{IF_HQRTR_LAN}} id {{VLAN_SRV}} ipv4.addresses {{HQ_RTR_V100}} ipv4.method manual\nnmcli con up vlan{{VLAN_SRV}}'
        }
      },
      {
        dev: 'HQ-RTR', text: 'VLAN клиентов (здесь будет DHCP)',
        cmd: {
          alt: 'mkdir -p /etc/net/ifaces/{{IF_HQRTR_LAN}}.{{VLAN_CLI}}\nprintf "TYPE=vlan\\nHOST={{IF_HQRTR_LAN}}\\nVID={{VLAN_CLI}}\\n" > /etc/net/ifaces/{{IF_HQRTR_LAN}}.{{VLAN_CLI}}/options\necho "{{HQ_RTR_V200}}" > /etc/net/ifaces/{{IF_HQRTR_LAN}}.{{VLAN_CLI}}/ipv4address',
          nm: 'nmcli con add type vlan con-name vlan{{VLAN_CLI}} dev {{IF_HQRTR_LAN}} id {{VLAN_CLI}} ipv4.addresses {{HQ_RTR_V200}} ipv4.method manual\nnmcli con up vlan{{VLAN_CLI}}'
        }
      },
      {
        dev: 'HQ-RTR', text: 'VLAN управления',
        cmd: {
          alt: 'mkdir -p /etc/net/ifaces/{{IF_HQRTR_LAN}}.{{VLAN_MGT}}\nprintf "TYPE=vlan\\nHOST={{IF_HQRTR_LAN}}\\nVID={{VLAN_MGT}}\\n" > /etc/net/ifaces/{{IF_HQRTR_LAN}}.{{VLAN_MGT}}/options\necho "{{HQ_RTR_V999}}" > /etc/net/ifaces/{{IF_HQRTR_LAN}}.{{VLAN_MGT}}/ipv4address\nsystemctl restart network',
          nm: 'nmcli con add type vlan con-name vlan{{VLAN_MGT}} dev {{IF_HQRTR_LAN}} id {{VLAN_MGT}} ipv4.addresses {{HQ_RTR_V999}} ipv4.method manual\nnmcli con up vlan{{VLAN_MGT}}'
        }
      },
      {
        dev: 'HQ-SRV', text: 'Сервер в VLAN — настройки самой ОС не меняются',
        cmd: 'ip -c -br a',
        note: 'Разтегирование делает HQ-RTR или гипервизор. В Proxmox у ВМ HQ-SRV на адаптере ставим VLAN Tag = {{VLAN_SRV}}, у HQ-CLI — {{VLAN_CLI}}. На самом сервере VLAN-интерфейс создавать не нужно.'
      }
    ],
    check: [
      { dev: 'HQ-RTR', cmd: 'ip -c -br a', expect: 'видны {{IF_HQRTR_LAN}}.{{VLAN_SRV}}, .{{VLAN_CLI}}, .{{VLAN_MGT}} со своими адресами' },
      { dev: 'HQ-RTR', cmd: 'ping -c3 {{HQ_SRV.ip}}', expect: 'HQ-SRV отвечает через VLAN' }
    ],
    report: [{ req: 'VLAN', cmd: 'ip -c -br a\nbridge vlan 2>/dev/null | head -20' }],
    pitfall: 'На транке оставляют свой IPv4-адрес из DHCP — часть тегованных подынтерфейсов «не поднимается». И наоборот: на самих VLAN-интерфейсах забывают ipv4address, тогда ip a показывает их DOWN, DOWN.'
  },
  {
    module: 1, num: 5, title: 'SSH: нестандартный порт, баннер, ограничение попыток', devices: SRVS, time: '6 мин',
    why: 'Требование типовое: SSH слушает порт года экзамена, пускает только sshuser, даёт не более 2 попыток и показывает баннер. В ALT конфиг лежит в /etc/openssh/sshd_config (не в /etc/ssh, как в RHEL), а служба называется sshd.',
    steps: SRVS.map(function (d) {
      var iface = d === 'HQ-SRV' ? '{{IF_HQSRV}}' : '{{IF_BRSRV}}';
      var ip = d === 'HQ-SRV' ? '{{HQ_SRV.ip}}' : '{{BR_SRV.ip}}';
      return {
        dev: d, text: 'Настроить sshd',
        cmd: 'printf "Port {{SSH_PORT}}\\nAllowUsers sshuser\\nMaxAuthTries 2\\nBanner /etc/openssh/banner\\n" >> /etc/openssh/sshd_config\necho "Authorized access only" > /etc/openssh/banner\nsshd -t\nsystemctl enable --now sshd\nsystemctl restart sshd',
        note: 'Перед restart убедишься, что sshd -t не ругается: при битом конфиге служба не поднимется и доступ к машине останется только через консоль гипервизора.'
      };
    }),
    check: [
      { dev: 'HQ-RTR', cmd: 'ssh -p {{SSH_PORT}} sshuser@{{HQ_SRV.ip}}', expect: 'запрашивается пароль, виден баннер Authorized access only' },
      { dev: 'HQ-SRV', cmd: 'ss -tlnp | grep {{SSH_PORT}}', expect: 'sshd слушает {{SSH_PORT}}' }
    ],
    report: [{ req: 'SSH', cmd: 'ss -tlnp | grep sshd\nssh -p {{SSH_PORT}} sshuser@{{HQ_SRV.ip}}' }],
    pitfall: 'Port дописывают в конец файла, а выше уже есть закомментированная строка Port 22 — обычно работает, но если в конфиге есть второй активный Port, sshd слушает оба. Опаснее всего рестарт sshd с опечаткой: теряешь удалённый доступ посреди экзамена: на Proxmox перед systemctl restart sshd делай снапшот ВМ.'
  },
  {
    module: 1, num: 6, title: 'GRE-туннель HQ-RTR ↔ BR-RTR', devices: RTRS, time: '7 мин',
    why: 'GRE (протокол 47) инкапсулирует IP-пакеты одной площадки внутрь пакетов через сеть провайдера, поэтому между HQ и BR появляется виртуальный прямой канал 10.0.0.0/30. Поверх него потом поднимается OSPF и, в модуле 3, шифрование.',
    steps: [
      {
        dev: 'HQ-RTR', text: 'Создать gre1',
        cmd: {
          alt: `mkdir -p /etc/net/ifaces/gre1
echo "TYPE=iptun" > /etc/net/ifaces/gre1/options
echo "TUNTYPE=gre" >> /etc/net/ifaces/gre1/options
echo "TUNLOCAL={{HQ_RTR_WAN.ip}}" >> /etc/net/ifaces/gre1/options
echo "TUNREMOTE={{BR_RTR_WAN.ip}}" >> /etc/net/ifaces/gre1/options
echo 'TUNOPTIONS="ttl 64"' >> /etc/net/ifaces/gre1/options
echo "HOST={{IF_HQRTR_WAN}}" >> /etc/net/ifaces/gre1/options
echo "{{GRE_HQ}}" > /etc/net/ifaces/gre1/ipv4address
systemctl restart network`,
          nm: 'nmcli con add type ip-tunnel con-name gre1 ifname gre1 mode gre local {{HQ_RTR_WAN.ip}} remote {{BR_RTR_WAN.ip}}\nnmcli con mod gre1 ipv4.addresses {{GRE_HQ}} ipv4.method manual\nnmcli con up gre1'
        }
      },
      {
        dev: 'BR-RTR', text: 'Зеркальный gre1',
        cmd: {
          alt: `mkdir -p /etc/net/ifaces/gre1
echo "TYPE=iptun" > /etc/net/ifaces/gre1/options
echo "TUNTYPE=gre" >> /etc/net/ifaces/gre1/options
echo "TUNLOCAL={{BR_RTR_WAN.ip}}" >> /etc/net/ifaces/gre1/options
echo "TUNREMOTE={{HQ_RTR_WAN.ip}}" >> /etc/net/ifaces/gre1/options
echo 'TUNOPTIONS="ttl 64"' >> /etc/net/ifaces/gre1/options
echo "HOST={{IF_BRRTR_WAN}}" >> /etc/net/ifaces/gre1/options
echo "{{GRE_BR}}" > /etc/net/ifaces/gre1/ipv4address
systemctl restart network`,
          nm: 'nmcli con add type ip-tunnel con-name gre1 ifname gre1 mode gre local {{BR_RTR_WAN.ip}} remote {{HQ_RTR_WAN.ip}}\nnmcli con mod gre1 ipv4.addresses {{GRE_BR}} ipv4.method manual\nnmcli con up gre1'
        }
      }
    ],
    check: [
      { dev: 'HQ-RTR', cmd: 'ip -c -br a show gre1', expect: 'gre1 UP, адрес {{GRE_HQ}}' },
      { dev: 'HQ-RTR', cmd: 'ping -c3 {{GRE_BR.ip}}', expect: 'туннель работает' },
      { dev: 'BR-RTR', cmd: 'ping -c3 {{GRE_HQ.ip}}', expect: 'в обратную сторону тоже' }
    ],
    report: [{ req: 'туннель', cmd: 'ip -c -br -4 a | grep gre\nping -c4 {{GRE_BR.ip}}' }],
    pitfall: 'local/remote переставлены местами — туннель поднят, но ping не проходит. Или GRE-трафик не пущен через будущий межсетевой экран (нужно разрешение протокола gre), и после включения firewall туннель падает.'
  },
  {
    module: 1, num: 7, title: 'OSPF через FRRouting', devices: RTRS, time: '10 мин',
    why: 'OSPF — протокол динамической маршрутизации типа link-state: оба роутера обмениваются LSA и сами строят маршруты в сети друг друга, включая VLAN-подсети и сеть BR. passive-interface default нужен, чтобы OSPF не болтался в адресах, где нет соседей, а MD5-ключ проверяет, что сосед свой.',
    steps: [
      {
        dev: 'HQ-RTR', text: 'Установить и включить FRR',
        cmd: 'apt-get update\napt-get install -y frr\nsed -i "s/ospfd=no/ospfd=yes/" /etc/frr/daemons\nsystemctl enable --now frr\nvtysh -c "show version"'
      },
      {
        dev: 'HQ-RTR', text: 'Конфиг OSPF в vtysh',
        cmd: 'vtysh',
        file: {
          path: 'режим vtysh (config terminal)',
          body: 'configure terminal\nrouter ospf\n ospf router-id {{RID_HQ}}\n network {{GRE_HQ.net}}/{{GRE_HQ.pfx}} area {{OSPF_AREA}}\n redistribute connected\n passive-interface default\n no passive-interface gre1\n!\ninterface gre1\n ip ospf authentication message-digest\n ip ospf message-digest-key 1 md5 {{PASS}}\nend\nwrite memory\nexit'
        }
      },
      {
        dev: 'BR-RTR', text: 'То же на BR-RTR',
        cmd: 'apt-get install -y frr\nsed -i "s/ospfd=no/ospfd=yes/" /etc/frr/daemons\nsystemctl enable --now frr\nvtysh',
        file: {
          path: 'режим vtysh (config terminal)',
          body: 'configure terminal\nrouter ospf\n ospf router-id {{RID_BR}}\n network {{GRE_HQ.net}}/{{GRE_HQ.pfx}} area {{OSPF_AREA}}\n network {{BR_RTR_LAN.net}}/{{BR_RTR_LAN.pfx}} area {{OSPF_AREA}}\n redistribute connected\n passive-interface default\n no passive-interface gre1\n!\ninterface gre1\n ip ospf authentication message-digest\n ip ospf message-digest-key 1 md5 {{PASS}}\nend\nwrite memory\nexit'
        },
        note: 'router-id обязан быть уникальным: два одинаковых 1.1.1.1 — соседство не поднимется. Сеть туннеля на обеих сторонах объявляется одна и та же ({{GRE_HQ.net}}/{{GRE_HQ.pfx}}).'
      }
    ],
    check: [
      { dev: 'HQ-RTR', cmd: 'vtysh -c "show ip ospf neighbor"', expect: 'State_Adjacency = FULL через 30–40 секунд' },
      { dev: 'HQ-RTR', cmd: 'vtysh -c "show ip route ospf"', expect: 'появились сети BR ({{BR_RTR_LAN.net}}/{{BR_RTR_LAN.pfx}})' },
      { dev: 'HQ-RTR', cmd: 'ping -c3 {{BR_SRV.ip}}', expect: 'сквозная доступность через туннель' }
    ],
    report: [{ req: 'OSPF', cmd: 'vtysh -c "show ip ospf neighbor"\nvtysh -c "show ip route ospf"' }],
    pitfall: 'Не сделали write memory — после перезагрузки конфигурация FRR пустая. Не сняли passive с gre1 — сосед зависает в Init/2-Way. Разные MD5-ключи или разные зоны — тоже вечно Init.'
  },
  {
    module: 1, num: 8, title: 'Форвардинг и NAT (MASQUERADE)', devices: ['ISP', 'HQ-RTR', 'BR-RTR'], time: '6 мин',
    why: 'Роутер по умолчанию не пересылает чужие пакеты. Включаем ip_forward и одно правило POSTROUTING MASQUERADE — локальные сети с приватными адресами выходят в интернет за одним адресом WAN-интерфейса.',
    steps: ['ISP', 'HQ-RTR', 'BR-RTR'].map(function (d) {
      var wan = d === 'ISP' ? '{{IF_ISP_WAN}}' : (d === 'HQ-RTR' ? '{{IF_HQRTR_WAN}}' : '{{IF_BRRTR_WAN}}');
      return {
        dev: d, text: 'Форвардинг + NAT наружу',
        cmd: 'echo "net.ipv4.ip_forward = 1" >> /etc/sysctl.conf\nsysctl -p\napt-get install -y iptables iptables-service\niptables -t nat -A POSTROUTING -o ' + wan + ' -j MASQUERADE\nservice iptables save\nsystemctl enable --now iptables'
      };
    }),
    check: [
      { dev: 'любой роутер', cmd: 'cat /proc/sys/net/ipv4/ip_forward', expect: '1' },
      { dev: 'любой роутер', cmd: 'iptables -t nat -L POSTROUTING -n -v', expect: 'правило MASQUERADE на WAN' },
      { dev: 'HQ-SRV', cmd: 'ping -c3 8.8.8.8', expect: 'интернет через NAT' }
    ],
    report: [{ req: 'NAT', cmd: 'iptables -t nat -L POSTROUTING -n -v\nping -c4 8.8.8.8' }],
    pitfall: 'Правило навешали на внутренний интерфейс (-i вместо -o) — адрес не подменяется. Правила не сохранили через service iptables save, и после reboot NAT исчезает, а эксперт перезагружает стенд.'
  },
  {
    module: 1, num: 9, title: 'DHCP-сервер для HQ-CLI', devices: ['HQ-RTR', 'HQ-CLI'], time: '8 мин',
    why: 'HQ-RTR раздаёт адреса клиентам VLAN {{VLAN_CLI}}: пул, шлюз, DNS и домен. Отдельно указывают интерфейс, на котором dhcpd слушает, иначе он ждёт DISCOVER на всех и не отвечает.',
    steps: [
      {
        dev: 'HQ-RTR', text: 'Установить пакет',
        cmd: 'apt-get install -y dhcp-server'
      },
      {
        dev: 'HQ-RTR', text: 'Конфигурация области',
        cmd: 'vim /etc/dhcp/dhcpd.conf',
        file: {
          path: '/etc/dhcp/dhcpd.conf',
          body: 'option domain-name "{{DOMAIN}}";\noption domain-name-servers {{HQ_SRV.ip}};\ndefault-lease-time 600;\nmax-lease-time 7200;\nauthoritative;\n\nsubnet {{HQ_RTR_V200.net}} netmask {{HQ_RTR_V200.mask}} {\n  range {{DHCP_FROM}} {{DHCP_TO}};\n  option routers {{HQ_RTR_V200.ip}};\n}'
        }
      },
      {
        dev: 'HQ-RTR', text: 'Привязать к VLAN-интерфейсу и запустить',
        cmd: `sed -i "s/^DHCPDARGS=.*/DHCPDARGS='{{IF_HQRTR_LAN}}.{{VLAN_CLI}}'/g" /etc/sysconfig/dhcpd
systemctl enable --now dhcpd
systemctl status dhcpd --no-pager`,
        note: 'В ALT переменная может называться DHCPD_ARGS или DHCPDv4_ARGS — посмотри содержимое /etc/sysconfig/dhcpd перед sed. Проще и надёжнее отредактировать файл вручную.'
      },
      {
        dev: 'HQ-CLI', text: 'Получить адрес',
        cmd: {
          alt: 'echo "dhcp" > /etc/net/ifaces/{{IF_HQCLI}}/ipv4address\nsystemctl restart network\nip -c -br a',
          nm: 'nmcli con mod "{{IF_HQCLI}}" ipv4.method auto\nnmcli con up "{{IF_HQCLI}}"\nip -c -br a'
        }
      }
    ],
    check: [
      { dev: 'HQ-RTR', cmd: 'journalctl -eu dhcpd -n 20 --no-pager', expect: 'нет ошибок конфигурации, служба active (running)' },
      { dev: 'HQ-CLI', cmd: 'ip -c -br a', expect: 'адрес из пула {{DHCP_FROM}}–{{DHCP_TO}}' },
      { dev: 'HQ-CLI', cmd: 'cat /etc/resolv.conf', expect: 'nameserver {{HQ_SRV.ip}}' }
    ],
    report: [{ req: 'DHCP', cmd: 'systemctl status dhcpd --no-pager\njournalctl -eu dhcpd -n 20 --no-pager' }, { req: 'DHCP на клиенте', cmd: 'ip -c -br a' }],
    pitfall: 'Пула нет в объявленной подсети (range вне {{HQ_RTR_V200.net}}/{{HQ_RTR_V200.pfx}}) — dhcpd стартует и молчит. Забыли указать интерфейс — не отвечает. Клиент в другом VLAN — тоже не отвечает, нужен helper или DHCP там, где клиент.'
  },
  {
    module: 1, num: 10, title: 'DNS на HQ-SRV', devices: ['HQ-SRV', 'HQ-CLI'], time: '12 мин',
    why: 'Проверяют прямую зону домена, обратную зону и переадресацию наружу. BIND (named) — «взрослый» вариант с зонами; dnsmasq — быстрее поднять, если в задании не требуется явная обратная зона. Держи оба: на площадке встречается и то, и другое.',
    steps: [
      {
        dev: 'HQ-SRV', text: 'Вариант А — BIND: установить',
        cmd: 'apt-get install -y bind\nsystemctl enable named'
      },
      {
        dev: 'HQ-SRV', text: 'Вариант А — /etc/bind/named.conf',
        cmd: 'vim /etc/bind/named.conf',
        file: {
          path: '/etc/bind/named.conf',
          body: 'options {\n    directory "/var/bind";\n    listen-on { any; };\n    allow-query { any; };\n    recursion yes;\n    forwarders { {{EXT_DNS}}; };\n    forward first;\n};\n\nzone "{{DOMAIN}}" IN {\n    type master;\n    file "/etc/bind/{{DOMAIN}}.zone";\n};\n\nzone "{{HQ_RTR_V100.rev}}.in-addr.arpa" IN {\n    type master;\n    file "/etc/bind/{{HQ_RTR_V100.rev}}.rev";\n};'
        },
        note: 'Имя обратной зоны — перевернутые октеты сети: для {{HQ_RTR_V100.net}} это 100.168.192.in-addr.arpa. Проверь руками, если менял адресный план.'
      },
      {
        dev: 'HQ-SRV', text: 'Вариант А — файл прямой зоны',
        cmd: 'vim /etc/bind/{{DOMAIN}}.zone',
        file: {
          path: '/etc/bind/{{DOMAIN}}.zone',
          body: '$TTL 86400\n@   IN SOA hq-srv.{{DOMAIN}}. admin.{{DOMAIN}}. (\n        2026010101 ; serial YYYYMMDDNN\n        3600       ; refresh\n        1800       ; retry\n        604800     ; expire\n        86400 )    ; minimum\n\n@       IN  NS  hq-srv.{{DOMAIN}}.\n\nhq-rtr  IN  A   {{HQ_RTR_V100.ip}}\nhq-srv  IN  A   {{HQ_SRV.ip}}\nhq-cli  IN  A   {{HQ_CLI.ip}}\nbr-rtr  IN  A   {{BR_RTR_LAN.ip}}\nbr-srv  IN  A   {{BR_SRV.ip}}\ndocker  IN  A   {{ISP_HQ.ip}}\nweb     IN  A   {{ISP_BR.ip}}'
        },
        note: 'Точки в конце имён обязательны: без них BIND доклеит суффикс зоны и запись поедет не туда. При каждой правке поднимаем serial.'
      },
      {
        dev: 'HQ-SRV', text: 'Вариант А — обратная зона',
        cmd: 'vim /etc/bind/{{HQ_RTR_V100.rev}}.rev',
        file: {
          path: '/etc/bind/{{HQ_RTR_V100.rev}}.rev',
          body: '$TTL 86400\n@   IN SOA hq-srv.{{DOMAIN}}. admin.{{DOMAIN}}. (\n        2026010101 3600 1800 604800 86400 )\n@   IN  NS   hq-srv.{{DOMAIN}}.\n1   IN  PTR  hq-rtr.{{DOMAIN}}.\n2   IN  PTR  hq-srv.{{DOMAIN}}.'
        }
      },
      {
        dev: 'HQ-SRV', text: 'Проверить и перезапустить',
        cmd: 'named-checkconf /etc/bind/named.conf\nnamed-checkzone {{DOMAIN}} /etc/bind/{{DOMAIN}}.zone\nsystemctl restart named'
      },
      {
        dev: 'HQ-SRV', text: 'Вариант Б — dnsmasq, если нужен быстрый DNS без зон',
        cmd: 'apt-get install -y dnsmasq',
        file: {
          path: '/etc/dnsmasq.conf',
          body: 'no-hosts\nserver={{EXT_DNS}}\ncache-size=1000\nall-servers\nno-negcache\ninterface=*\nhost-record=hq-rtr.{{DOMAIN}},{{HQ_RTR_V100.ip}}\nhost-record=hq-rtr.{{DOMAIN}},{{HQ_RTR_V200.ip}}\nhost-record=hq-rtr.{{DOMAIN}},{{HQ_RTR_V999.ip}}\nhost-record=hq-srv.{{DOMAIN}},{{HQ_SRV.ip}}\nhost-record=hq-cli.{{DOMAIN}},{{HQ_CLI.ip}}\naddress=/br-rtr.{{DOMAIN}}/{{BR_RTR_LAN.ip}}\naddress=/br-srv.{{DOMAIN}}/{{BR_SRV.ip}}\naddress=/docker.{{DOMAIN}}/{{ISP_HQ.ip}}\naddress=/web.{{DOMAIN}}/{{ISP_BR.ip}}'
        }
      },
      {
        dev: 'HQ-SRV', text: 'Вариант Б — запуск dnsmasq',
        cmd: 'systemctl enable --now dnsmasq\nss -tlnp | grep 53'
      },
      {
        dev: 'HQ-CLI', text: 'Указать DNS-сервер и проверить',
        cmd: {
          alt: 'echo "nameserver {{HQ_SRV.ip}}" > /etc/resolv.conf\nhost hq-rtr.{{DOMAIN}}',
          nm: 'nmcli con mod "{{IF_HQCLI}}" ipv4.dns "{{HQ_SRV.ip}}"\nnmcli con up "{{IF_HQCLI}}"\nhost hq-rtr.{{DOMAIN}}'
        }
      }
    ],
    check: [
      { dev: 'HQ-SRV', cmd: 'nslookup hq-srv.{{DOMAIN}} 127.0.0.1', expect: 'вернул {{HQ_SRV.ip}}' },
      { dev: 'HQ-SRV', cmd: 'dig -x {{HQ_SRV.ip}} @127.0.0.1 +short', expect: 'PTR hq-srv.{{DOMAIN}} (для BIND)' },
      { dev: 'HQ-CLI', cmd: 'host ya.ru', expect: 'разрешился через forwarder — значит интернет и DNS работают вместе' }
    ],
    report: [{ req: 'DNS', cmd: 'nslookup hq-srv.{{DOMAIN}}\nnslookup {{HQ_SRV.ip}}\nhost ya.ru' }],
    pitfall: 'Зона не стартует из-за пропущенной точки после имени NS/SOA — BIND валится с "not a valid name". Serial не подняли — кэш показывает старые записи. И dnsmasq не стартует, потому что порт 53 уже занят (systemd-resolved или второй сервис).'
  },
  {
    module: 1, num: 11, title: 'Часовой пояс', devices: ALL6, time: '2 мин',
    why: 'Время должно совпадать с регионом проведения площадки. Это не косметика: Kerberos в AD не пустит в домен при расхождении больше 5 минут, а в логах и сертификатах время участвует напрямую.',
    steps: alldev('Поставить пояс площадки', 'timedatectl set-timezone {{TZ}}\ntimedatectl status | head -5'),
    check: [{ dev: 'любой узел', cmd: 'timedatectl', expect: 'Time zone: {{TZ}}' }],
    report: [{ req: 'время', cmd: 'timedatectl' }],
    pitfall: 'Пояс поставили на одном узле и забыли про остальные — в модуле 2 ввод в домен падает с KRB5_RB_TOOMANY_TICKETS / clock skew.'
  },
  {
    module: 1, num: 0, title: 'Итоговая проверка модуля 1', devices: ['HQ-CLI'], time: '5 мин',
    why: 'Проходимся сквозняком с рабочей станции: адрес, доступность шлюзов и серверов, выход в интернет, разрешение имён, SSH. Если здесь всё чисто — модуль закрыт.',
    steps: [{ dev: 'HQ-CLI', text: 'Полный прогон с клиента', cmd: 'ip -c -br a\nping -c2 {{HQ_RTR_V100.ip}}\nping -c2 {{HQ_SRV.ip}}\nping -c2 {{BR_SRV.ip}}\nping -c2 8.8.8.8\nnslookup hq-srv.{{DOMAIN}}\nnslookup br-srv.{{DOMAIN}}\nssh -p {{SSH_PORT}} sshuser@{{HQ_SRV.ip}}' }],
    check: [{ dev: 'HQ-CLI', cmd: 'traceroute {{BR_SRV.ip}}', expect: 'маршрут идёт через {{HQ_RTR_V200.ip}} → туннель → BR' }],
    report: [{ req: 'финал модуля 1', cmd: 'ip -c -br a\nping -c4 {{BR_SRV.ip}}\nnslookup hq-srv.{{DOMAIN}}' }]
  }
);

/* ==================== МОДУЛЬ 2 ==================== */

window.DX_TASKS.push(
  {
    module: 2, num: 1, title: 'Samba AD DC на BR-SRV и ввод HQ-CLI в домен', devices: ['BR-SRV', 'HQ-CLI'], time: '20 мин',
    why: 'BR-SRV становится контроллером домена Active Directory: Kerberos-аутентификация, DNS-зона домена и учётные записи пользователей. Хост должен быть FQDN, время — совпадать с контроллером, а DNS клиента — указывать на DC, иначе realm join не найдёт домен по SRV-записям.',
    steps: [
      {
        dev: 'BR-SRV', text: 'Установить роль контроллера домена',
        cmd: `apt-cache search samba
apt-get install -y task-samba-dc
# если пакета нет — по отдельности:
apt-get install -y samba samba-dc winbind krb5-workstation`
      },
      {
        dev: 'BR-SRV', text: 'Подготовка: остановить samba, убрать старый конфиг, проверить имя и время',
        cmd: `systemctl stop samba smbd nmbd winbind 2>/dev/null
mv /etc/samba/smb.conf /etc/samba/smb.conf.bak 2>/dev/null
rm -rf /var/lib/samba/private/*
hostnamectl set-hostname br-srv.{{DOMAIN}}
timedatectl set-timezone {{TZ}}`
      },
      {
        dev: 'BR-SRV', text: 'Провизионировать домен',
        cmd: `samba-tool domain provision \\
  --realm={{REALM}} --domain={{NETBIOS}} \\
  --adminpass='{{PASS}}' --dns-backend=SAMBA_INTERNAL \\
  --server-role=dc --use-rfc2307`,
        note: 'Ключ --interactive можно не ставить: тогда провизионер спросит то же самое по шагам. На вопросы жмём Enter, оставляя значения по умолчанию. Провизионирование необратимо без удаления /var/lib/samba — сначала снапшот. Пароль Administrator потом меняют на заданный в условии.'
      },
      {
        dev: 'BR-SRV', text: 'DNS — на самого себя',
        cmd: `cat > /etc/resolv.conf << 'EOF'
domain {{DOMAIN}}
search {{DOMAIN}}
nameserver 127.0.0.1
EOF
chattr +i /etc/resolv.conf`,
        note: 'chattr +i нужен, чтобы NetworkManager не перезаписал resolv.conf. Не забудь снять атрибут (chattr -i), если после этого нужно править DNS вручную.'
      },
      {
        dev: 'BR-SRV', text: 'Запустить службу домена',
        cmd: `systemctl unmask samba
systemctl enable samba
systemctl start samba`
      },
      {
        dev: 'BR-SRV', text: 'Учётные записи пользователей и группа',
        cmd: `for i in 1 2 3 4 5; do
  samba-tool user create hquser$i {{PASS}} --given-name="HQ User $i" --surname="$i"
done
samba-tool group add hq
for i in 1 2 3 4 5; do samba-tool group addmembers hq hquser$i; done`
      },
      {
        dev: 'HQ-CLI', text: 'Направить DNS на контроллер домена',
        cmd: {
          alt: `echo "nameserver {{BR_SRV.ip}}" > /etc/resolv.conf
nslookup {{DOMAIN}}`,
          nm: `nmcli con mod "{{IF_HQCLI}}" ipv4.dns "{{BR_SRV.ip}}"
nmcli con up "{{IF_HQCLI}}"
nslookup {{DOMAIN}}`
        }
      },
      {
        dev: 'HQ-CLI', text: 'Ввести машину в домен',
        cmd: `apt-get install -y sssd sssd-ad adcli realmd samba-common-tools
realm join --user=Administrator {{DOMAIN}}
systemctl enable --now sssd`
      },
      {
        dev: 'HQ-CLI', text: 'Права sudo для доменной группы',
        cmd: `visudo`,
        file: {
          path: '/etc/sudoers (строка в конец)',
          body: '%hq ALL=(ALL) NOPASSWD:/usr/bin/cat,/usr/bin/grep,/usr/bin/id'
        }
      }
    ],
    check: [
      { dev: 'BR-SRV', cmd: 'samba-tool domain info 127.0.0.1', expect: 'Domain: {{DOMAIN}}' },
      { dev: 'BR-SRV', cmd: 'samba-tool user list', expect: 'видны hquser1..hquser5' },
      { dev: 'BR-SRV', cmd: 'host -t A {{DOMAIN}} 127.0.0.1', expect: 'вернул {{BR_SRV.ip}}' },
      { dev: 'HQ-CLI', cmd: 'getent passwd hquser1', expect: 'запись доменного пользователя' },
      { dev: 'HQ-CLI', cmd: 'id hquser1', expect: 'в группе hq' }
    ],
    report: [
      { req: 'домен', cmd: 'samba-tool domain info 127.0.0.1\nsamba-tool user list' },
      { req: 'вход в домен с клиента', cmd: 'id hquser1\nsu - hquser1' }
    ],
    pitfall: 'Расхождение времени больше 5 минут — Kerberos отказывает, realm join висит на поиске KDC. DNS клиента смотрит не на DC — SRV-записи не находятся. И ещё: samba не стартует, если samba-internal DNS конфликтует со стоящим named (порт 53).'
  },
  {
    module: 2, num: 2, title: 'RAID0 на HQ-SRV (mdadm)', devices: ['HQ-SRV'], time: '8 мин',
    why: 'RAID0 — чередование данных по двум дискам: объём и скорость суммируются, отказоустойчивости нет. Сначала в гипервизоре добавляем два диска, потом собираем массив, форматируем и прописываем монтирование в fstab — иначе после перезагрузки /raid исчезнет.',
    steps: [
      {
        dev: 'HQ-SRV', text: 'Добавить 2 диска в гипервизоре',
        cmd: 'lsblk',
        note: 'В Proxmox: ВМ HQ-SRV → Hardware → Add → Hard Disk, два диска по 5 ГБ. В lsblk должны появиться sdb и sdc (или vdb/vdc — подставь свои имена в команды).'
      },
      {
        dev: 'HQ-SRV', text: 'Собрать массив',
        cmd: `apt-get install -y mdadm
mdadm --create /dev/md0 --level=0 --raid-devices=2 /dev/sdb /dev/sdc
mdadm --detail --scan | tee -a /etc/mdadm.conf`
      },
      {
        dev: 'HQ-SRV', text: 'Файловая система и автомонтирование',
        cmd: `mkfs.ext4 /dev/md0
mkdir -p /raid
echo "/dev/md0 /raid ext4 defaults 0 0" >> /etc/fstab
mount -a`
      }
    ],
    check: [
      { dev: 'HQ-SRV', cmd: 'cat /proc/mdstat', expect: 'md0 : active raid0 sdb[0] sdc[1]' },
      { dev: 'HQ-SRV', cmd: 'df -h /raid', expect: 'размер ≈ сумма двух дисков' },
      { dev: 'HQ-SRV', cmd: 'mdadm --detail /dev/md0 | head -15', expect: 'State: clean, Raid Level: raid0' }
    ],
    report: [{ req: 'RAID', cmd: 'cat /proc/mdstat\ndf -h /raid' }],
    pitfall: 'Форматируют /dev/sdb вместо /dev/md0. Забыли строку в /etc/mdadm.conf или в fstab — после reboot массив не собирается и NFS-экспорт из /raid/nfs отваливается.'
  },
  {
    module: 2, num: 3, title: 'NFS на HQ-SRV и autofs на HQ-CLI', devices: ['HQ-SRV', 'HQ-CLI'], time: '10 мин',
    why: 'HQ-SRV расшаривает каталог с RAID-массива, HQ-CLI монтирует его по обращению (autofs) — сетевая папка появляется сама, когда в неё заходят, и не висит в fstab мёртвым монтированием.',
    steps: [
      {
        dev: 'HQ-SRV', text: 'Экспорт',
        cmd: `apt-get install -y nfs-utils
mkdir -p /raid/nfs
chown nobody:nogroup /raid/nfs
chmod 777 /raid/nfs
vim /etc/exports`,
        file: {
          path: '/etc/exports',
          body: '/raid/nfs  {{HQ_RTR_V200.net}}/{{HQ_RTR_V200.mask}}(rw,sync,no_subtree_check,no_root_squash)'
        }
      },
      {
        dev: 'HQ-SRV', text: 'Применить и запустить',
        cmd: `exportfs -arv
systemctl enable --now nfs-server
iptables -A INPUT -s {{HQ_RTR_V200.net}}/{{HQ_RTR_V200.pfx}} -p tcp -m multiport --dports 111,2049 -j ACCEPT
iptables -A INPUT -s {{HQ_RTR_V200.net}}/{{HQ_RTR_V200.pfx}} -p udp -m multiport --dports 111,2049 -j ACCEPT`
      },
      {
        dev: 'HQ-CLI', text: 'autofs',
        cmd: `apt-get install -y nfs-utils autofs
mkdir -p /mnt/nfs
vim /etc/auto.master`,
        file: {
          path: '/etc/auto.master (строка в конец)',
          body: '/mnt/nfs  /etc/auto.nfs  --timeout=60'
        }
      },
      {
        dev: 'HQ-CLI', text: 'Карта монтирования',
        cmd: 'vim /etc/auto.nfs',
        file: {
          path: '/etc/auto.nfs',
          body: 'shared   -fstype=nfs4,rw   {{HQ_SRV.ip}}:/raid/nfs'
        }
      },
      { dev: 'HQ-CLI', text: 'Запуск', cmd: 'systemctl enable --now autofs' }
    ],
    check: [
      { dev: 'HQ-SRV', cmd: 'showmount -e localhost', expect: '/raid/nfs {{HQ_RTR_V200.net}}/{{HQ_RTR_V200.pfx}}' },
      { dev: 'HQ-CLI', cmd: 'ls /mnt/nfs/shared && df -h | grep nfs', expect: 'появилось смонтированное /mnt/nfs/shared' },
      { dev: 'HQ-CLI', cmd: 'touch /mnt/nfs/shared/test && ls -l /raid/nfs', expect: 'файл виден на сервере' }
    ],
    report: [{ req: 'NFS', cmd: 'showmount -e localhost\ndf -h | grep nfs' }],
    pitfall: 'no_root_squash забыли — root клиента не сможет писать. Права на сам каталог (chmod) не совпадают с опциями экспорта: NFS отвечает «permission denied» при смонтированной папке. Экспорт без exportfs -r после правки не применяется.'
  },
  {
    module: 2, num: 4, title: 'NTP: chrony — ISP сервером, остальные клиентами', devices: ALL6, time: '8 мин',
    why: 'Единое время нужно Kerberos, логам и планам резервного копирования. ISP синхронизируется с внешним пулом и раздаёт время внутрь, все узлы ходят к ISP, а не в интернет — так сеть живёт и без доступа наружу.',
    steps: [
      {
        dev: 'ISP', text: 'Сервер времени',
        cmd: 'apt-get install -y chrony\nvim /etc/chrony.conf',
        file: {
          path: '/etc/chrony.conf (ISP)',
          body: 'pool {{NTP_POOL}} iburst\nlocal stratum 5\nallow all\nbindaddress 0.0.0.0'
        }
      },
      { dev: 'ISP', text: 'Запуск сервера', cmd: 'systemctl enable --now chronyd' },
      {
        dev: 'остальные узлы', text: 'Клиенты: источник — ISP',
        cmd: `apt-get install -y chrony
sed -i "s/^pool.*/# pool/" /etc/chrony.conf
echo "server {{ISP_HQ.ip}} iburst" >> /etc/chrony.conf
systemctl enable --now chronyd
systemctl restart chronyd`,
        note: 'HQ-RTR и BR-RTR видят ISP напрямую; HQ-CLI и сервера — тоже, потому что маршруты и NAT уже есть из модуля 1. Если задание требует иерархию (SRV → RTR → ISP), вместо ISP подставь адрес вышестоящего узла.'
      }
    ],
    check: [
      { dev: 'ISP', cmd: 'chronyc sources -v', expect: 'активный источник со знаком *' },
      { dev: 'любой узел', cmd: 'chronyc tracking', expect: 'Reference ID = {{ISP_HQ.ip}}' },
      { dev: 'любой узел', cmd: 'date', expect: 'одинаковое время на всех шести' }
    ],
    report: [{ req: 'NTP', cmd: 'chronyc sources -v\nchronyc tracking\ndate' }],
    pitfall: 'Разрешили синхронизацию, но не открыли UDP 123 на межсетевом экране — клиенты висят без источника. И typичная ошибка: systemd-timesyncd конфликтует с chronyd, надо отключить первый.'
  },
  {
    module: 2, num: 5, title: 'Ansible на BR-SRV', devices: ['BR-SRV'], time: '10 мин',
    why: 'Ansible работает по SSH без агентов: список узлов в inventory, ключ root-а кладём на управляемые машины, после чего одной командой проверяем связность. Это база для задания модуля 3 с playbook-инвентаризацией.',
    steps: [
      {
        dev: 'BR-SRV', text: 'Установить и подготовить каталоги',
        cmd: `apt-get install -y ansible
mkdir -p /etc/ansible/PC-INFO
ssh-keygen -t rsa -b 4096 -N "" -f /root/.ssh/id_rsa`,
        file: {
          path: '/etc/ansible/ansible.cfg',
          body: '[defaults]\ninventory      = /etc/ansible/hosts\nhost_key_checking = False\nremote_user    = sshuser\nprivate_key_file = /root/.ssh/id_rsa'
        }
      },
      {
        dev: 'BR-SRV', text: 'Инвентарь',
        cmd: 'vim /etc/ansible/hosts',
        file: {
          path: '/etc/ansible/hosts',
          body: '[all]\nhq-rtr.{{DOMAIN}}  ansible_user=net_admin ansible_port=22\nhq-srv.{{DOMAIN}}  ansible_user=sshuser  ansible_port={{SSH_PORT}}\nhq-cli.{{DOMAIN}}  ansible_user=sshuser  ansible_port={{SSH_PORT}}\nbr-rtr.{{DOMAIN}}  ansible_user=net_admin ansible_port=22'
        }
      },
      {
        dev: 'BR-SRV', text: 'Разослать ключи',
        cmd: `ssh-copy-id -p {{SSH_PORT}} sshuser@{{HQ_SRV.ip}}
ssh-copy-id -p {{SSH_PORT}} sshuser@{{HQ_CLI.ip}}
ssh-copy-id net_admin@{{HQ_RTR_WAN.ip}}
ssh-copy-id net_admin@{{BR_RTR_WAN.ip}}`,
        note: 'На роутерах порт остаётся стандартный 22 — нестандартный порт включали только на серверах. Если в задании наоборот, поменяй -p.'
      },
      { dev: 'BR-SRV', text: 'Проверка связности', cmd: 'ansible all -m ping' }
    ],
    check: [
      { dev: 'BR-SRV', cmd: 'ansible all -m ping', expect: 'SUCCESS для всех четырёх узлов' },
      { dev: 'BR-SRV', cmd: 'ansible all -m command -a "hostname" -o', expect: 'имена узлов в одну строку' }
    ],
    report: [{ req: 'Ansible', cmd: 'ansible all -m ping' }],
    pitfall: 'SSH-ключ root не сгенерирован (ansible молча просит пароль), либо host_key_checking не отключён — первые соединения падают с проверкой ключа. Имя узла в inventory не резолвится: DNS на BR-SRV должен знать все имена.'
  },
  {
    module: 2, num: 6, title: 'Docker на BR-SRV: образы с ISO и docker-compose', devices: ['BR-SRV'], time: '12 мин',
    why: 'Сайт и база данных поднимаются двумя контейнерами из готовых образов. Интернет на площадке бывает недоступен, поэтому образы берутся с Additional.iso: монтируем диск, docker load, затем compose связывает контейнеры по именам сервисов.',
    steps: [
      {
        dev: 'BR-SRV', text: 'Установить Docker',
        cmd: `apt-get install -y docker-ce docker-ce-cli containerd.io docker-compose
systemctl enable --now docker
docker info | head -10`
      },
      {
        dev: 'BR-SRV', text: 'Загрузить образы с ISO',
        cmd: `mkdir -p /media/cdrom
mount /dev/sr0 /media/cdrom
ls /media/cdrom/docker/
for f in /media/cdrom/docker/*.tar; do docker load -i "$f"; done
docker images`,
        note: 'Точные имена образов смотри в выводе docker images — они же пойдут в docker-compose.yml. Если образ называется site:1.0, а не site:latest, пиши как в выводе.'
      },
      {
        dev: 'BR-SRV', text: 'Compose-файл',
        cmd: `mkdir -p /opt/docker
vim /opt/docker/docker-compose.yml`,
        file: {
          path: '/opt/docker/docker-compose.yml',
          body: `version: '3'
services:
  site:
    image: site:latest
    container_name: site
    restart: always
    ports:
      - "8080:8080"
    environment:
      DB_HOST: db
      DB_NAME: testdb
      DB_USER: test
      DB_PASSWORD: {{PASS}}
    depends_on:
      - db
  db:
    image: mariadb:latest
    container_name: db
    restart: always
    environment:
      MYSQL_ROOT_PASSWORD: {{PASS}}
      MYSQL_DATABASE: testdb
      MYSQL_USER: test
      MYSQL_PASSWORD: {{PASS}}`
        }
      },
      { dev: 'BR-SRV', text: 'Запуск', cmd: 'cd /opt/docker\ndocker-compose up -d\ndocker ps' }
    ],
    check: [
      { dev: 'BR-SRV', cmd: 'docker ps', expect: 'оба контейнера Up' },
      { dev: 'BR-SRV', cmd: 'curl -sI http://localhost:8080 | head -3', expect: 'HTTP 200' },
      { dev: 'BR-SRV', cmd: 'docker logs db --tail 20', expect: 'база поднялась, ошибок нет' }
    ],
    report: [{ req: 'Docker', cmd: 'docker ps\ncurl -sI http://localhost:8080' }],
    pitfall: 'Имя образа в compose не совпадает с docker images — «manifest unknown». Порт на хосте не опубликован (нет ports) — снаружи 8080 не отвечает. И не сделали restart: always — после перезагрузки ВМ сервис лежит.'
  },
  {
    module: 2, num: 7, title: 'Apache + PHP + MariaDB на HQ-SRV', devices: ['HQ-SRV'], time: '12 мин',
    why: 'Классический LAMP-стек: веб-приложение из ISO кладём в документ-рут, создаём базу и пользователя, правим конфиг приложения. В ALT пакет Apache называется apache2, а служба — httpd.',
    steps: [
      {
        dev: 'HQ-SRV', text: 'Установить стек',
        cmd: `apt-get install -y apache2 php php-mysqli mariadb-server
systemctl enable --now mariadb
systemctl enable --now httpd`
      },
      {
        dev: 'HQ-SRV', text: 'Развернуть приложение с ISO',
        cmd: `mkdir -p /media/cdrom
mount /dev/sr0 /media/cdrom
ls /media/cdrom/web/
cp -r /media/cdrom/web/* /var/www/html/`
      },
      {
        dev: 'HQ-SRV', text: 'База и пользователь',
        cmd: `mysql -u root << 'SQLEOF'
CREATE DATABASE IF NOT EXISTS webdb;
CREATE USER IF NOT EXISTS 'web'@'localhost' IDENTIFIED BY '{{PASS}}';
GRANT ALL PRIVILEGES ON webdb.* TO 'web'@'localhost';
FLUSH PRIVILEGES;
SQLEOF
mysql webdb < /media/cdrom/web/dump.sql`
      },
      {
        dev: 'HQ-SRV', text: 'Конфиг подключения приложения',
        cmd: `grep -r "db_host\\|database\\|DB_" /var/www/html/ | head -20
vim /var/www/html/config.php
systemctl restart httpd`,
        note: 'В config.php сверяют четыре значения: хост (localhost), имя БД (webdb), пользователь (web) и пароль. Ошибка в любом — сайт отдаёт «Error connecting to database».'
      }
    ],
    check: [
      { dev: 'HQ-SRV', cmd: 'curl -s http://localhost/ | head -20', expect: 'страница приложения' },
      { dev: 'HQ-SRV', cmd: 'mysql -u web -p{{PASS}} -e "show databases"', expect: 'видна webdb' },
      { dev: 'HQ-SRV', cmd: 'systemctl status httpd mariadb --no-pager | grep Active', expect: 'обе active (running)' }
    ],
    report: [{ req: 'веб-сервер', cmd: 'curl -s http://localhost/\nmysql -e "show databases;"' }],
    pitfall: 'php-mysqli не стоит — белый экран без ошибок. Права на /var/www/html (www-data не читает файлы после cp без -r или с владельцем root). И SELinux-подобные ограничения на нетипичные порты: для 8080 нужен отдельный Listen и разрешение.'
  },
  {
    module: 2, num: 8, title: 'Проброс портов (DNAT) на HQ-RTR и BR-RTR', devices: RTRS, time: '8 мин',
    why: 'nginx на ISP должен дотянуться до серверов, у которых приватные адреса. Решается правилом PREROUTING DNAT на WAN-интерфейсе роутера: входящее соединение на порт переадресуется внутрь сети. Обязательное дополнение — разрешение в цепочке FORWARD, иначе пакет не пройдёт фильтрацию.',
    steps: [
      {
        dev: 'HQ-RTR', text: '8080 → HQ-SRV:80 и SSH → HQ-SRV',
        cmd: `iptables -t nat -A PREROUTING -i {{IF_HQRTR_WAN}} -p tcp --dport 8080 -j DNAT --to-destination {{HQ_SRV.ip}}:80
iptables -A FORWARD -d {{HQ_SRV.ip}} -p tcp --dport 80 -j ACCEPT
iptables -t nat -A PREROUTING -i {{IF_HQRTR_WAN}} -p tcp --dport {{SSH_PORT}} -j DNAT --to-destination {{HQ_SRV.ip}}:{{SSH_PORT}}
iptables -A FORWARD -d {{HQ_SRV.ip}} -p tcp --dport {{SSH_PORT}} -j ACCEPT
service iptables save`,
        note: 'Если nginx обращается к HQ-RTR по адресу {{HQ_RTR_WAN.ip}}, то цель проброса — этот адрес и порт 8080. Порт 80 снаружи тоже вариант — смотри формулировку задания.'
      },
      {
        dev: 'BR-RTR', text: '8080 → BR-SRV:8080 и SSH',
        cmd: `iptables -t nat -A PREROUTING -i {{IF_BRRTR_WAN}} -p tcp --dport 8080 -j DNAT --to-destination {{BR_SRV.ip}}:8080
iptables -A FORWARD -d {{BR_SRV.ip}} -p tcp --dport 8080 -j ACCEPT
iptables -t nat -A PREROUTING -i {{IF_BRRTR_WAN}} -p tcp --dport {{SSH_PORT}} -j DNAT --to-destination {{BR_SRV.ip}}:{{SSH_PORT}}
iptables -A FORWARD -d {{BR_SRV.ip}} -p tcp --dport {{SSH_PORT}} -j ACCEPT
service iptables save`
      }
    ],
    check: [
      { dev: 'HQ-RTR', cmd: 'iptables -t nat -L PREROUTING -n -v', expect: 'два правила DNAT' },
      { dev: 'ISP', cmd: 'curl -sI http://{{HQ_RTR_WAN.ip}}:8080 | head -3', expect: 'HTTP от HQ-SRV' },
      { dev: 'ISP', cmd: 'curl -sI http://{{BR_RTR_WAN.ip}}:8080 | head -3', expect: 'HTTP от BR-SRV' }
    ],
    report: [{ req: 'проброс', cmd: 'iptables -t nat -L PREROUTING -n -v' }],
    pitfall: 'Сделали DNAT, но не пропустили FORWARD — соединение висит. Проброс на -o вместо -i. И MASQUERADE из модуля 1 иногда ломает обратный путь: при проблемах добавляют правило SNAT для трафика роутер → сервер.'
  },
  {
    module: 2, num: 9, title: 'nginx: обратный прокси на ISP', devices: ['ISP'], time: '8 мин',
    why: 'ISP принимает запросы по именам web. и docker. и раздаёт их на внутренние серверы, подставляя заголовки X-Real-IP и Host. Работает это только при правильных A-записях в DNS: имена должны указывать на адреса ISP со стороны нужной сети.',
    steps: [
      {
        dev: 'ISP', text: 'Установить',
        cmd: 'apt-get install -y nginx\nsystemctl enable nginx'
      },
      {
        dev: 'ISP', text: 'Конфиг проксирования',
        cmd: 'vim /etc/nginx/conf.d/proxy.conf',
        file: {
          path: '/etc/nginx/conf.d/proxy.conf',
          body: `server {
    listen 80;
    server_name web.{{DOMAIN}};
    location / {
        proxy_pass http://{{HQ_RTR_WAN.ip}}:8080;
        proxy_http_version 1.1;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
    }
}
server {
    listen 80;
    server_name docker.{{DOMAIN}};
    location / {
        proxy_pass http://{{BR_RTR_WAN.ip}}:8080;
        proxy_http_version 1.1;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
    }
}`
        }
      },
      { dev: 'ISP', text: 'Проверить и применить', cmd: 'nginx -t\nsystemctl restart nginx\nss -tlnp | grep :80' }
    ],
    check: [
      { dev: 'HQ-CLI', cmd: 'curl -sI http://web.{{DOMAIN}}/ | head -3', expect: 'HTTP 200/302 от внутреннего сервера' },
      { dev: 'HQ-CLI', cmd: 'curl -sI http://docker.{{DOMAIN}}/ | head -3', expect: 'ответ от Docker-сайта на BR-SRV' },
      { dev: 'ISP', cmd: 'tail -20 /var/log/nginx/error.log', expect: 'нет upstream timed out / connection refused' }
    ],
    report: [{ req: 'nginx', cmd: 'nginx -t\ncurl -sI http://web.{{DOMAIN}}/' }],
    pitfall: 'proxy_pass на имя, а DNS на ISP не настроен — 502. Забыли proxy_set_header Host — приложение с виртуальными хостами отдаёт не ту страницу.'
  },
  {
    module: 2, num: 10, title: 'HTTP Basic Auth для сайта на nginx', devices: ['ISP'], time: '5 мин',
    why: 'Один из виртуальных хостов защищается базовой аутентификацией: файл .htpasswd с логином из задания и две директивы в server-блоке. Проверяют обычно вводом логина/пароля в браузере и ответом 401 без них.',
    steps: [
      {
        dev: 'ISP', text: 'Создать файл паролей',
        cmd: `apt-get install -y apache2-utils
htpasswd -c /etc/nginx/.htpasswd WEB
# ввести пароль {{PASS}}
# неинтерактивный вариант:
apt-get install -y openssl
echo "WEB:$(openssl passwd -apr1 '{{PASS}}')" > /etc/nginx/.htpasswd`
      },
      {
        dev: 'ISP', text: 'Включить auth в server-блоке web',
        cmd: 'vim /etc/nginx/conf.d/proxy.conf',
        file: {
          path: '/etc/nginx/conf.d/proxy.conf (server web.{{DOMAIN}})',
          body: 'auth_basic "Access restricted";\nauth_basic_user_file /etc/nginx/.htpasswd;'
        }
      },
      { dev: 'ISP', text: 'Применить', cmd: 'nginx -t && systemctl restart nginx' }
    ],
    check: [
      { dev: 'HQ-CLI', cmd: 'curl -sI http://web.{{DOMAIN}}/ | head -1', expect: 'HTTP/1.1 401 Unauthorized' },
      { dev: 'HQ-CLI', cmd: 'curl -s -u WEB:{{PASS}} -I http://web.{{DOMAIN}}/ | head -1', expect: 'HTTP/1.1 200 OK' }
    ],
    report: [{ req: 'HTTP auth', cmd: 'curl -sI http://web.{{DOMAIN}}/\ncurl -su WEB:{{PASS}} -I http://web.{{DOMAIN}}/' }],
    pitfall: 'htpasswd запускают без -c и перезаписывают файл, теряя пользователя. Пароль в .htpasswd в открытом виде — 401 всегда. И auth_basic вставили в location, а проверяют корень — различающееся поведение, лучше на уровне server.'
  },
  {
    module: 2, num: 11, title: 'Яндекс Браузер на HQ-CLI', devices: ['HQ-CLI'], time: '4 мин',
    why: 'Проверяют установку стороннего rpm-пакета и умение проверить результат. Нужен именно для демонстрации входа на сайт под доменным пользователем.',
    steps: [
      {
        dev: 'HQ-CLI', text: 'Установка',
        cmd: `apt-cache search yandex
apt-get install -y yandex-browser-stable
# если в репозитории нет:
cd /tmp
curl -LO "https://repo.yandex.ru/yandex-browser/rpm/stable/x86_64/yandex-browser-current.stable.x86_64.rpm"
rpm -ivh yandex-browser-current.stable.x86_64.rpm || yum -y localinstall yandex-browser-current.stable.x86_64.rpm`
      }
    ],
    check: [
      { dev: 'HQ-CLI', cmd: 'rpm -q yandex-browser-stable', expect: 'имя и версия пакета' },
      { dev: 'HQ-CLI', cmd: 'yandex-browser --version', expect: 'версия браузера' }
    ],
    report: [{ req: 'браузер', cmd: 'rpm -qa | grep yandex' }],
    pitfall: 'Ставят rpm без решения зависимостей — пакет установлен, не запускается. На ВМ без графики проверить можно только rpm -q.'
  },
  {
    module: 2, num: 0, title: 'Итоговая проверка модуля 2', devices: ['BR-SRV', 'HQ-SRV', 'HQ-CLI'], time: '6 мин',
    why: 'Сквозная проверка сервисов модуля: домен, диск, расшаренная папка, время, контейнеры, веб и прокси. Каждая строка — будущий скриншот в отчёт.',
    steps: [
      { dev: 'BR-SRV', text: 'Сервисы BR-SRV', cmd: 'samba-tool domain info 127.0.0.1\nsamba-tool user list\ndocker ps\nansible all -m ping' },
      { dev: 'HQ-SRV', text: 'Сервисы HQ-SRV', cmd: 'cat /proc/mdstat\ndf -h /raid\nshowmount -e localhost\nsystemctl status httpd mariadb named --no-pager | grep Active' },
      { dev: 'HQ-CLI', text: 'Со стороны клиента', cmd: 'id hquser1\ndf -h | grep nfs\nchronyc sources -v\ncurl -su WEB:{{PASS}} -I http://web.{{DOMAIN}}/' }
    ],
    report: [{ req: 'финал модуля 2', cmd: 'getent passwd hquser1\ndf -h\ndocker ps' }]
  }
);

/* ==================== МОДУЛЬ 3 ==================== */

window.DX_TASKS.push(
  {
    module: 3, num: 1, title: 'VPN между площадками: WireGuard (и вариант IPsec)', devices: RTRS, time: '15 мин',
    why: 'GRE из модуля 1 не шифрует трафик. WireGuard поверх существующей связности добавляет шифрование: на каждом конце своя пара ключей, а AllowedIPs задаёт, какие сети вообще пойдут в туннель. Endpoint — адрес другого роутера со стороны ISP.',
    steps: [
      {
        dev: 'HQ-RTR', text: 'Установить и сгенерировать ключи',
        cmd: `apt-get install -y wireguard wireguard-tools
mkdir -p /etc/wireguard && chmod 700 /etc/wireguard
wg genkey | tee /etc/wireguard/hq-private.key | wg pubkey > /etc/wireguard/hq-public.key
chmod 600 /etc/wireguard/hq-private.key
cat /etc/wireguard/hq-public.key`
      },
      {
        dev: 'BR-RTR', text: 'То же на BR-RTR',
        cmd: `apt-get install -y wireguard wireguard-tools
mkdir -p /etc/wireguard && chmod 700 /etc/wireguard
wg genkey | tee /etc/wireguard/br-private.key | wg pubkey > /etc/wireguard/br-public.key
chmod 600 /etc/wireguard/br-private.key
cat /etc/wireguard/br-public.key`,
        note: 'Обменяйтесь публичными ключами: то, что вывело cat на одной стороне, вписываете в Peer на другой. Приватные ключи не копируют.'
      },
      {
        dev: 'HQ-RTR', text: 'Конфиг wg0',
        cmd: 'vim /etc/wireguard/wg0.conf',
        file: {
          path: '/etc/wireguard/wg0.conf (HQ-RTR)',
          body: `[Interface]
PrivateKey = <содержимое hq-private.key>
Address = {{WG_HQ}}
ListenPort = 51820
PostUp = iptables -A FORWARD -i wg0 -j ACCEPT; iptables -A FORWARD -o wg0 -j ACCEPT
PostDown = iptables -D FORWARD -i wg0 -j ACCEPT; iptables -D FORWARD -o wg0 -j ACCEPT

[Peer]
PublicKey = <BR_PUBLIC>
AllowedIPs = {{BR_RTR_LAN.net}}/{{BR_RTR_LAN.pfx}}, {{WG_BR.ip}}/32
Endpoint = {{BR_RTR_WAN.ip}}:51820
PersistentKeepalive = 25`
        }
      },
      {
        dev: 'BR-RTR', text: 'Конфиг wg0',
        cmd: 'vim /etc/wireguard/wg0.conf',
        file: {
          path: '/etc/wireguard/wg0.conf (BR-RTR)',
          body: `[Interface]
PrivateKey = <содержимое br-private.key>
Address = {{WG_BR}}
ListenPort = 51820
PostUp = iptables -A FORWARD -i wg0 -j ACCEPT; iptables -A FORWARD -o wg0 -j ACCEPT
PostDown = iptables -D FORWARD -i wg0 -j ACCEPT; iptables -D FORWARD -o wg0 -j ACCEPT

[Peer]
PublicKey = <HQ_PUBLIC>
AllowedIPs = {{HQ_RTR_V100.net}}/{{HQ_RTR_V100.pfx}}, {{HQ_RTR_V200.net}}/{{HQ_RTR_V200.pfx}}, {{WG_HQ.ip}}/32
Endpoint = {{HQ_RTR_WAN.ip}}:51820
PersistentKeepalive = 25`
        }
      },
      { dev: 'оба роутера', text: 'Запуск и автозапуск', cmd: 'systemctl enable --now wg-quick@wg0\nwg show' },
      {
        dev: 'если вместо WireGuard требуют IPsec', text: 'Коротко: strongSwan',
        cmd: `apt-get install -y strongswan
vim /etc/strongswan/ipsec.conf`,
        file: {
          path: '/etc/strongswan/ipsec.conf (эскиз)',
          body: `conn hq-br
    left={{HQ_RTR_WAN.ip}}  leftsubnet={{HQ_RTR_V100.net}}/{{HQ_RTR_V100.pfx}},{{HQ_RTR_V200.net}}/{{HQ_RTR_V200.pfx}}
    right={{BR_RTR_WAN.ip}} rightsubnet={{BR_RTR_LAN.net}}/{{BR_RTR_LAN.pfx}}
    authby=secret
    auto=start
    ike=aes256-sha256-modp2048
    esp=aes256-sha256`
        },
        note: 'Секрет — в /etc/strongswan/ipsec.secrets: «{{HQ_RTR_WAN.ip}} {{BR_RTR_WAN.ip}} : PSK "{{PASS}}"». Проверка: strongswan status и ping в чужую сеть.'
      }
    ],
    check: [
      { dev: 'HQ-RTR', cmd: 'wg show', expect: 'peer с latest handshake и списком AllowedIPs' },
      { dev: 'HQ-RTR', cmd: 'ping -c3 {{WG_BR.ip}}', expect: 'туннель живёт' },
      { dev: 'HQ-RTR', cmd: 'ping -c3 {{BR_SRV.ip}}', expect: 'доступ в сеть BR через VPN' }
    ],
    report: [{ req: 'VPN', cmd: 'wg show\nping -c4 {{BR_SRV.ip}}' }],
    pitfall: 'AllowedIPs не содержит нужную сеть — трафик идёт в обход туннеля и не шифруется (формально задание не выполнено). Не открыт UDP 51820 на firewall — handshake не происходит. В приватный ключ вставили публичный.'
  },
  {
    module: 3, num: 2, title: 'Межсетевой экран на роутерах', devices: RTRS, time: '12 мин',
    why: 'Принцип «запрещено всё, разрешено нужное»: сначала временно открываем всё и добавляем нужные разрешения, проверяем связность — и только потом ставим политику DROP. Так ты не отрезаешь себе SSH посреди экзамена.',
    steps: [
      {
        dev: 'HQ-RTR', text: 'Безопасный старт: всё разрешить',
        cmd: `iptables -P INPUT ACCEPT
iptables -P FORWARD ACCEPT
iptables -P OUTPUT ACCEPT
iptables -F
iptables -t nat -F`
      },
      {
        dev: 'HQ-RTR', text: 'Разрешающие правила',
        cmd: `iptables -A INPUT -m conntrack --ctstate ESTABLISHED,RELATED -j ACCEPT
iptables -A INPUT -i lo -j ACCEPT
iptables -A FORWARD -m conntrack --ctstate ESTABLISHED,RELATED -j ACCEPT
iptables -A INPUT -p tcp --dport 22 -j ACCEPT
iptables -A INPUT -p tcp --dport {{SSH_PORT}} -j ACCEPT
iptables -A INPUT -p gre -j ACCEPT
iptables -A INPUT -p udp --dport 51820 -j ACCEPT
iptables -A INPUT -p udp --dport 123 -j ACCEPT
iptables -A INPUT -p ospf -j ACCEPT
iptables -A INPUT -p icmp -j ACCEPT
iptables -A FORWARD -i {{IF_HQRTR_LAN}} -o {{IF_HQRTR_WAN}} -j ACCEPT
iptables -A FORWARD -i {{IF_HQRTR_LAN}}.{{VLAN_SRV}} -o {{IF_HQRTR_WAN}} -j ACCEPT
iptables -A FORWARD -i {{IF_HQRTR_LAN}}.{{VLAN_CLI}} -o {{IF_HQRTR_WAN}} -j ACCEPT`
      },
      {
        dev: 'HQ-RTR', text: 'Проверить, потом закрывать',
        cmd: `ping -c3 8.8.8.8   # с HQ-SRV
ssh -p {{SSH_PORT}} sshuser@{{HQ_SRV.ip}}
iptables -P INPUT DROP
iptables -P FORWARD DROP
iptables -t nat -A POSTROUTING -o {{IF_HQRTR_WAN}} -j MASQUERADE
service iptables save`,
        note: 'Порядок критичен: политику DROP ставят только после того, как все нужные соединения проверены, и в этот момент должна оставаться открыта SSH-сессия, через которую ты работаешь (правило ESTABLISHED её и спасёт).'
      },
      { dev: 'BR-RTR', text: 'Аналогично на BR-RTR', cmd: 'то же, где WAN — {{IF_BRRTR_WAN}}, внутренние — {{IF_BRRTR_LAN}}' }
    ],
    check: [
      { dev: 'HQ-RTR', cmd: 'iptables -L -n -v | head -30', expect: 'цепочки INPUT/FORWARD с политикой DROP и списком ACCEPT' },
      { dev: 'HQ-SRV', cmd: 'ping -c3 8.8.8.8', expect: 'интернет сохранился' },
      { dev: 'HQ-CLI', cmd: 'ssh -p {{SSH_PORT}} sshuser@{{HQ_SRV.ip}}', expect: 'SSH проходит' }
    ],
    report: [{ req: 'МСЭ', cmd: 'iptables -L -n -v\niptables -t nat -L -n -v' }],
    pitfall: 'Самая частая потеря баллов: поставили DROP и всё сломали, а времени на восстановление нет. Также забывают -p gre и -p ospf — тогда туннель и соседство падают ровно в момент включения экрана. Перед iptables -P DROP — снапшот ВМ в Proxmox, откат занимает 10 секунд.'
  },
  {
    module: 3, num: 3, title: 'Zabbix: мониторинг сети', devices: ['HQ-SRV', 'HQ-CLI', 'BR-SRV', 'HQ-RTR', 'BR-RTR'], time: '18 мин',
    why: 'HQ-SRV — сервер мониторинга с веб-интерфейсом, все узлы ставят zabbix-agent и сообщают, кому отчитываться. Требуется запись mon. в DNS и доступность веб-интерфейса по имени.',
    steps: [
      {
        dev: 'HQ-SRV', text: 'Пакеты',
        cmd: `apt-cache search zabbix
apt-get install -y zabbix-server-mysql zabbix-agent zabbix-web-mysql zabbix-apache-conf`
      },
      {
        dev: 'HQ-SRV', text: 'База данных',
        cmd: `mysql -u root << 'SQLEOF'
CREATE DATABASE IF NOT EXISTS zabbix CHARACTER SET utf8mb4 COLLATE utf8mb4_bin;
CREATE USER IF NOT EXISTS 'zabbix'@'localhost' IDENTIFIED BY '{{PASS}}';
GRANT ALL PRIVILEGES ON zabbix.* TO 'zabbix'@'localhost';
SET GLOBAL log_bin_trust_function_creators = 1;
FLUSH PRIVILEGES;
SQLEOF
find /usr/share -name "create*.sql.gz" | grep -i zabbix
zcat /usr/share/zabbix-sql-scripts/mysql/create.sql.gz | mysql -uzabbix -p{{PASS}} zabbix`
      },
      {
        dev: 'HQ-SRV', text: 'Конфиг сервера',
        cmd: 'vim /etc/zabbix/zabbix_server.conf',
        file: {
          path: '/etc/zabbix/zabbix_server.conf (строки)',
          body: 'DBHost=localhost\nDBName=zabbix\nDBUser=zabbix\nDBPassword={{PASS}}'
        }
      },
      {
        dev: 'HQ-SRV', text: 'DNS-запись и запуск',
        cmd: `echo "mon  IN  A  {{HQ_SRV.ip}}" >> /etc/bind/{{DOMAIN}}.zone
sed -i "s/^        20[0-9]*/        $(date +%Y%m%d)01/" /etc/bind/{{DOMAIN}}.zone
systemctl restart named
systemctl enable --now zabbix-server zabbix-agent httpd
tail -20 /var/log/zabbix/zabbix_server.log`,
        note: 'После правки зоны обязательно поднимите serial — иначе кэш не обновится. Веб-интерфейс: http://mon.{{DOMAIN}}/zabbix, вход Admin / zabbix.'
      },
      {
        dev: 'остальные узлы', text: 'Агенты',
        cmd: `apt-get install -y zabbix-agent
sed -i "s/^Server=.*/Server={{HQ_SRV.ip}}/; s/^ServerActive=.*/ServerActive={{HQ_SRV.ip}}/" /etc/zabbix/zabbix_agentd.conf
sed -i "s/^Hostname=.*/Hostname=$(hostname -f)/" /etc/zabbix/zabbix_agentd.conf
systemctl enable --now zabbix-agent
iptables -A INPUT -s {{HQ_SRV.ip}} -p tcp --dport 10050 -j ACCEPT`,
        note: 'На узлах без брандмауэра правило iptables можно пропустить. Hostname должен совпадать с именем хоста, который добавишь в веб-интерфейсе, — иначе данные не привяжутся.'
      },
      { dev: 'HQ-SRV', text: 'Добавление узлов в веб-интерфейсе', cmd: 'Data collection → Hosts → Create host: имя = Hostname агента, Group = Zabbix servers, Agent interfaces = IP узла:10050' }
    ],
    check: [
      { dev: 'HQ-SRV', cmd: 'zabbix_get -s {{BR_SRV.ip}} -k system.hostname', expect: 'имя узла — агент отвечает' },
      { dev: 'HQ-SRV', cmd: 'systemctl status zabbix-server --no-pager | grep Active', expect: 'active (running)' },
      { dev: 'HQ-CLI', cmd: 'nslookup mon.{{DOMAIN}}', expect: '{{HQ_SRV.ip}}' }
    ],
    report: [{ req: 'мониторинг', cmd: 'zabbix_get -s {{HQ_CLI.ip}} -k system.uptime\nzabbix_get -s {{BR_SRV.ip}} -k system.uptime' }],
    pitfall: 'Схема БД не импортирована — сервер стартует и падает с «table zabbix.* doesn\'t exist». Не отключили SELinux-подобные ограничения / не открыли 10050 — узлы красным. Разные Hostname в конфиге и в веб-интерфейсе — «host not found».'
  },
  {
    module: 3, num: 4, title: 'Централизованные логи: rsyslog + logrotate', devices: ['HQ-SRV', 'HQ-RTR', 'BR-RTR', 'BR-SRV', 'HQ-CLI'], time: '10 мин',
    why: 'HQ-SRV собирает события с узлов на UDP/TCP 514 и раскладывает их по каталогам вида /opt/logs/имя-узла/программа.log. logrotate не даёт этим файлам съесть диск: ротация раз в неделю, 4 архива, сжатие.',
    steps: [
      {
        dev: 'HQ-SRV', text: 'Сервер логов',
        cmd: 'apt-get install -y rsyslog\nmkdir -p /opt/logs && chmod 755 /opt/logs\nvim /etc/rsyslog.conf',
        file: {
          path: '/etc/rsyslog.conf (раскомментировать / добавить)',
          body: 'module(load="imudp")\ninput(type="imudp" port="514")\nmodule(load="imtcp")\ninput(type="imtcp" port="514")\n\n$template RemoteLogs,"/opt/logs/%HOSTNAME%/%PROGRAMNAME%.log"\n*.warn ?RemoteLogs\n& stop'
        }
      },
      { dev: 'HQ-SRV', text: 'Запуск и проверка порта', cmd: 'systemctl enable --now rsyslog\nss -ulnp | grep 514\nss -tlnp | grep 514' },
      {
        dev: 'остальные узлы', text: 'Отправка на сервер',
        cmd: `apt-get install -y rsyslog
echo '*.warn   @{{HQ_SRV.ip}}:514' >> /etc/rsyslog.conf
systemctl restart rsyslog
logger -p user.warn "Тест rsyslog с $(hostname)"`,
        note: 'Один @ = UDP, два @@ = TCP. В задании обычно указан транспорт — проверь формулировку.'
      },
      { dev: 'HQ-SRV', text: 'logrotate', cmd: 'vim /etc/logrotate.d/remote-logs', file: { path: '/etc/logrotate.d/remote-logs', body: '/opt/logs/*/*.log {\n    weekly\n    rotate 4\n    compress\n    missingok\n    notifempty\n    create 644 root root\n    postrotate\n        systemctl reload rsyslog 2>/dev/null || true\n    endscript\n}' } },
      { dev: 'HQ-SRV', text: 'Тест ротации', cmd: 'logrotate -d /etc/logrotate.d/remote-logs\nlogrotate -f /etc/logrotate.d/remote-logs' }
    ],
    check: [
      { dev: 'HQ-SRV', cmd: 'ls /opt/logs/', expect: 'появились каталоги с именами узлов' },
      { dev: 'HQ-SRV', cmd: 'grep "Тест rsyslog" /opt/logs/*/*.log', expect: 'сообщение с клиента дошло' }
    ],
    report: [{ req: 'логи', cmd: 'ls -lR /opt/logs | head -30\ncat /opt/logs/{{DOMAIN}}/*.log | tail -10' }],
    pitfall: '& stop в конце правила сервера без него логи дублируются в /var/log/messages. Порт 514 не открыт на сервере — клиент «молча» не добирается (UDP ошибок не показывает). Имя узла в %HOSTNAME% не совпадает с ожидаемым из-за неверного FQDN.'
  },
  {
    module: 3, num: 5, title: 'Сетевая печать CUPS', devices: ['HQ-SRV', 'HQ-CLI'], time: '8 мин',
    why: 'HQ-SRV — сервер печати с виртуальным PDF-принтером, HQ-CLI подключается к нему по IPP. Проверяют, что веб-интерфейс CUPS доступен из локальных сетей и что задание уходит на сервер.',
    steps: [
      {
        dev: 'HQ-SRV', text: 'Установить и открыть доступ',
        cmd: 'apt-get install -y cups cups-pdf\nvim /etc/cups/cupsd.conf',
        file: {
          path: '/etc/cups/cupsd.conf (фрагменты)',
          body: `Port 631
Listen 0.0.0.0:631

<Location />
  Order allow,deny
  Allow from {{HQ_RTR_V100.net}}/{{HQ_RTR_V100.pfx}}
  Allow from {{HQ_RTR_V200.net}}/{{HQ_RTR_V200.pfx}}
</Location>

<Location /admin>
  Order allow,deny
  Allow all
</Location>`
        }
      },
      {
        dev: 'HQ-SRV', text: 'Принтер и запуск',
        cmd: `systemctl enable --now cups
lpadmin -p PDF -v cups-pdf:/ -m CUPS-PDF.ppd -E
lpadmin -d PDF
lpstat -p -d`
      },
      {
        dev: 'HQ-CLI', text: 'Подключение к сетевому принтеру',
        cmd: `apt-get install -y cups cups-client
lpadmin -p HQ-PDF -v ipp://{{HQ_SRV.ip}}:631/printers/PDF -m everywhere -E
lpstat -p -d
echo "тест" | lp -d HQ-PDF`
      }
    ],
    check: [
      { dev: 'HQ-SRV', cmd: 'lpstat -p -d', expect: 'PDF принимает задания, задан по умолчанию' },
      { dev: 'HQ-SRV', cmd: 'ls /var/spool/cups-pdf/$(whoami)/', expect: 'появился PDF после теста с клиента' },
      { dev: 'HQ-CLI', cmd: 'lpstat -o', expect: 'задание в очереди' }
    ],
    report: [{ req: 'печать', cmd: 'lpstat -p -d\nlpq' }],
    pitfall: 'Оставили Listen localhost:631 — снаружи порт недоступен. На клиентах принтер добавляют URI без /printers/имя. Правило firewall на 631 забыли — очередь висит '
  },
  {
    module: 3, num: 6, title: 'Ansible playbook: инвентаризация узлов', devices: ['BR-SRV'], time: '10 мин',
    why: 'Один запуск playbook собирает с всех узлов hostname, адреса, ОС, число CPU и объём RAM и складывает по файлу на узел в /etc/ansible/PC-INFO. Это связывает задание 5 модуля 2 (Ansible) с требованием отчётности.',
    steps: [
      {
        dev: 'BR-SRV', text: 'Взять playbook с ISO или создать',
        cmd: `mount /dev/sr0 /media/cdrom 2>/dev/null
ls /media/cdrom/ansible/ 2>/dev/null
cp /media/cdrom/ansible/playbook.yml /etc/ansible/ 2>/dev/null
mkdir -p /etc/ansible/PC-INFO
vim /etc/ansible/playbook.yml`,
        file: {
          path: '/etc/ansible/playbook.yml',
          body: `---
- name: Inventory nodes
  hosts: all
  gather_facts: yes
  tasks:
    - name: Collect system info
      shell: |
        echo "hostname: $(hostname -f)"
        echo "ip: $(hostname -I | tr -s ' ')"
        echo "os: $(cat /etc/altlinux-release 2>/dev/null || head -1 /etc/os-release)"
        echo "cpu_count: $(nproc)"
        echo "ram_mb: $(free -m | awk '/^Mem/{print $2}')"
      register: info

    - name: Save to PC-INFO
      copy:
        content: "{{ info.stdout }}\\n"
        dest: "/etc/ansible/PC-INFO/{{ inventory_hostname }}.yml"
      delegate_to: localhost`
        }
      },
      { dev: 'BR-SRV', text: 'Запуск', cmd: 'ansible-playbook /etc/ansible/playbook.yml' }
    ],
    check: [
      { dev: 'BR-SRV', cmd: 'ls -l /etc/ansible/PC-INFO/', expect: 'по файлу на каждый узел' },
      { dev: 'BR-SRV', cmd: 'cat /etc/ansible/PC-INFO/hq-srv.{{DOMAIN}}.yml', expect: 'заполненные поля' }
    ],
    report: [{ req: 'инвентаризация', cmd: 'ansible-playbook /etc/ansible/playbook.yml\nls -l /etc/ansible/PC-INFO/' }],
    pitfall: 'Playbook не видит узлы — не настроен inventory из модуля 2 или не разослан ключ. FAILED на одном узле не отменяет остальные: проверяй вывод построчно, а не только итоговый «ok».'
  },
  {
    module: 3, num: 7, title: 'fail2ban на HQ-SRV', devices: ['HQ-SRV'], time: '6 мин',
    why: 'fail2ban читает лог аутентификации и банит IP по правилу jail: после maxretry неудачных попыток на findtime секунд. Порт в jail обязан совпадать с реальным портом SSH, иначе фильтр не находит строки.',
    steps: [
      {
        dev: 'HQ-SRV', text: 'Установить и настроить jail',
        cmd: 'apt-get install -y fail2ban\nvim /etc/fail2ban/jail.local',
        file: {
          path: '/etc/fail2ban/jail.local',
          body: `[DEFAULT]
bantime  = 60
findtime = 60
maxretry = 3

[sshd]
enabled  = true
port     = {{SSH_PORT}}
logpath  = %(sshd_log)s
# в ALT встречается /var/log/secure или /var/log/auth.log — проверь, какой пишется
backend  = polling`
        }
      },
      { dev: 'HQ-SRV', text: 'Запуск', cmd: 'systemctl enable --now fail2ban\nfail2ban-client status\nfail2ban-client status sshd' }
    ],
    check: [
      { dev: 'HQ-SRV', cmd: 'fail2ban-client status sshd', expect: 'Filter and active: sshd, Count currently banned' },
      { dev: 'HQ-RTR', text: '', cmd: 'for i in 1 2 3; do ssh -p {{SSH_PORT}} wrong@{{HQ_SRV.ip}}; done', expect: 'после третьей попытки SSH с этого IP перестаёт отвечать' },
      { dev: 'HQ-SRV', cmd: 'iptables -L f2b-sshd -n', expect: 'цепочка с DROP по бан-листу' }
    ],
    report: [{ req: 'fail2ban', cmd: 'fail2ban-client status sshd' }],
    pitfall: 'Порт 22 вместо {{SSH_PORT}} — бан не срабатывает никогда. Неверный logpath — jail «активен», но фильтрует ноль записей. Разбанить свой IP: fail2ban-client set sshd unbanip <IP>.'
  },
  {
    module: 3, num: 8, title: 'Резервное копирование (Кибер Бэкап)', devices: ['HQ-SRV', 'HQ-CLI'], time: '15 мин',
    why: 'HQ-SRV — сервер управления, HQ-CLI — узел хранения. Создаются организация, администратор, два плана (файлы /etc и база webdb) и запуск вручную. Баллы ставят за факт успешного задания копирования, а не за установку пакета.',
    steps: [
      {
        dev: 'HQ-SRV', text: 'Установить сервер управления',
        cmd: `mkdir -p /media/kib
mount /dev/sr1 /media/kib 2>/dev/null || mount /dev/sr0 /media/kib
ls /media/kib/
rpm -ivh /media/kib/kiberbackup-management-server-*.rpm 2>/dev/null || apt-get install -y kiberbackup-management-server
systemctl enable --now kiberbackup-management`
      },
      {
        dev: 'HQ-CLI', text: 'Узел хранения',
        cmd: `mount /dev/sr0 /mnt 2>/dev/null
rpm -ivh /mnt/kiberbackup-storage-node-*.rpm 2>/dev/null || apt-get install -y kiberbackup-storage-node
mkdir -p /backup
chown kiberbackup:kiberbackup /backup 2>/dev/null || chmod 777 /backup`
      },
      {
        dev: 'HQ-SRV', text: 'Веб-интерфейс: первичная настройка',
        cmd: 'открыть http://{{HQ_SRV.ip}}:9877',
        note: '1) принять лицензионное соглашение; 2) Добавить организацию — irpo; 3) Создать администратора — irpoadmin / {{PASS}}; 4) Инфраструктура → Добавить узел хранения → IP {{HQ_CLI.ip}} → путь /backup.'
      },
      {
        dev: 'HQ-SRV', text: 'Планы резервного копирования',
        cmd: 'создать два плана',
        note: 'План 1: Объект — Файлы и папки → /etc; Хранилище — HQ-CLI:/backup; Расписание — дежурное. План 2: Объект — Базы данных → MariaDB → webdb. Для каждого — Выполнить сейчас, дождаться Completed.'
      }
    ],
    check: [
      { dev: 'HQ-SRV', cmd: 'ss -tlnp | grep 9877', expect: 'сервер управления слушает' },
      { dev: 'HQ-CLI', cmd: 'ls -l /backup', expect: 'появились каталоги заданий' },
      { dev: 'HQ-SRV', cmd: 'в веб-интерфейсе: Активности', expect: 'оба задания со статусом Completed' }
    ],
    report: [{ req: 'бэкап', cmd: 'ls -l /backup' }],
    pitfall: 'Узел хранения не добавлен (или недоступен по сети) — планы создаются, но падают. На HQ-CLI нет прав на /backup — «access denied» в активностях. Не указали агента/инфраструктуру, и задание «успешно» копирует пустоту.'
  },
  {
    module: 3, num: 0, title: 'Итоговая проверка модуля 3', devices: ALL6, time: '6 мин',
    why: 'Последний прогон: шифрованный канал, экран, мониторинг, логи, защита от подбора и наличие копий. Если что-то из этого не работает, быстрее чинить сейчас, чем на проверке экспертом.',
    steps: [
      { dev: 'HQ-RTR', text: 'VPN и экран', cmd: 'wg show\niptables -L -n -v | head -20\nping -c3 {{BR_SRV.ip}}' },
      { dev: 'HQ-SRV', text: 'Сервисы', cmd: 'systemctl status zabbix-server rsyslog fail2ban --no-pager | grep Active\nls /opt/logs/' },
      { dev: 'HQ-CLI', text: 'Клиентская часть', cmd: 'zabbix_get -s {{HQ_CLI.ip}} -k system.uptime 2>/dev/null\nlpstat -p\nls /backup' }
    ],
    report: [{ req: 'финал модуля 3', cmd: 'wg show\niptables -L INPUT -n -v\nfail2ban-client status sshd' }]
  }
);

