/* Данные мастера — КИМ 09.02.06-1-2027, Том 1 (инвариантная часть).
   Задания 1 (11 пунктов), 2 (9 пунктов), 3 (9 пунктов). Только Linux:
   EcoRouter в КИМе указан как основной, но здесь ведём запасной вариант —
   серверная ОС на базе ALT Linux, как на площадке.
   Плейсхолдеры {{KEY}} и {{KEY.ip|net|mask|pfx|rev}} подставляются из
   редактора «Мой вариант». Jinja с пробелами внутри скобок не подпадает. */

var HOSTS = [
  ['ISP', 'isp'], ['HQ-RTR', 'hq-rtr'], ['BR-RTR', 'br-rtr'], ['BR-FW', 'br-fw'],
  ['HQ-SRV', 'hq-srv'], ['BR-SRV', 'br-srv'], ['HQ-CLI', 'hq-cli']
];
var ALL7 = HOSTS.map(function (h) { return h[0]; });
var RTRS = ['HQ-RTR', 'BR-RTR'];
var SRVS = ['HQ-SRV', 'BR-SRV'];

function hsteps(text, tail) {
  return HOSTS.map(function (h) {
    return { dev: h[0], text: text, cmd: 'hostnamectl set-hostname ' + h[1] + '.{{DOMAIN}}' + (tail ? '\n' + tail : '') };
  });
}

window.DX_VARS = [
  { k: 'DOMAIN', group: 'Общее', label: 'Домен и DNS-суффикс', type: 'text', def: 'au-team.irpo' },
  { k: 'REALM', group: 'Общее', label: 'Kerberos REALM (заглавами)', type: 'text', def: 'AU-TEAM.IRPO' },
  { k: 'NETBIOS', group: 'Общее', label: 'NetBIOS-имя домена', type: 'text', def: 'AU-TEAM' },
  { k: 'PASS', group: 'Общее', label: 'Пароль из условия', type: 'text', def: 'P@ssw0rd' },
  { k: 'TZ', group: 'Общее', label: 'Часовой пояс площадки', type: 'text', def: 'Europe/Moscow' },
  { k: 'SSH_PORT', group: 'Общее', label: 'Порт SSH на серверах', type: 'int', def: '2027' },
  { k: 'SSH_UID', group: 'Общее', label: 'UID пользователя sshuser', type: 'int', def: '2027' },
  { k: 'EXT_DNS', group: 'Общее', label: 'DNS пересылки (forwarder)', type: 'ip', def: '77.88.8.7' },
  { k: 'NTP_POOL', group: 'Общее', label: 'Вышестоящий NTP (на выбор)', type: 'text', def: 'ntp.ru' },
  { k: 'OSPF_AREA', group: 'Общее', label: 'Зона OSPF', type: 'text', def: '0' },

  { k: 'VLAN_SRV', group: 'VLAN офиса HQ', label: 'VLAN 100 — HQ-SRV (≤32)', type: 'int', def: '100' },
  { k: 'VLAN_CLI', group: 'VLAN офиса HQ', label: 'VLAN 200 — HQ-CLI (≤16)', type: 'int', def: '200' },
  { k: 'VLAN_MGT', group: 'VLAN офиса HQ', label: 'VLAN 999 — управление (≤8)', type: 'int', def: '999' },

  { k: 'ISP_HQ', group: 'Каналы провайдера', label: 'ISP, интерфейс к HQ-RTR', type: 'cidr', def: '172.16.1.1/28' },
  { k: 'ISP_BR', group: 'Каналы провайдера', label: 'ISP, интерфейс к BR-RTR', type: 'cidr', def: '172.16.2.1/28' },
  { k: 'HQ_RTR_WAN', group: 'Каналы провайдера', label: 'HQ-RTR, интерфейс к ISP', type: 'cidr', def: '172.16.1.2/28' },
  { k: 'BR_RTR_WAN', group: 'Каналы провайдера', label: 'BR-RTR, интерфейс к ISP', type: 'cidr', def: '172.16.2.2/28' },

  { k: 'HQ_RTR_V100', group: 'Офис HQ', label: 'HQ-RTR, VLAN 100 (SRV-NET)', type: 'cidr', def: '192.168.100.1/27' },
  { k: 'HQ_RTR_V200', group: 'Офис HQ', label: 'HQ-RTR, VLAN 200 (CLI-NET)', type: 'cidr', def: '192.168.200.1/28' },
  { k: 'HQ_RTR_V999', group: 'Офис HQ', label: 'HQ-RTR, VLAN 999 (mgmt)', type: 'cidr', def: '192.168.99.1/29' },
  { k: 'HQ_SRV', group: 'Офис HQ', label: 'HQ-SRV', type: 'cidr', def: '192.168.100.2/27' },
  { k: 'HQ_CLI', group: 'Офис HQ', label: 'HQ-CLI (адрес из DHCP)', type: 'cidr', def: '192.168.200.2/28' },
  { k: 'DHCP_FROM', group: 'Офис HQ', label: 'DHCP, начало пула', type: 'ip', def: '192.168.200.3' },
  { k: 'DHCP_TO', group: 'Офис HQ', label: 'DHCP, конец пула', type: 'ip', def: '192.168.200.14' },

  { k: 'BR_RTR_FW', group: 'Офис BR и экран', label: 'BR-RTR, интерфейс к BR-FW (FW-NET)', type: 'cidr', def: '192.168.30.1/30' },
  { k: 'BR_FW_UP', group: 'Офис BR и экран', label: 'BR-FW, интерфейс к BR-RTR', type: 'cidr', def: '192.168.30.2/30' },
  { k: 'BR_FW_LAN', group: 'Офис BR и экран', label: 'BR-FW, интерфейс к BR-SRV (BR-NET)', type: 'cidr', def: '192.168.40.1/28' },
  { k: 'BR_SRV', group: 'Офис BR и экран', label: 'BR-SRV', type: 'cidr', def: '192.168.40.2/28' },

  { k: 'GRE_HQ', group: 'Туннель GRE', label: 'gre1 на HQ-RTR (из 10.10.10.0/24)', type: 'cidr', def: '10.10.10.1/30' },
  { k: 'GRE_BR', group: 'Туннель GRE', label: 'gre1 на BR-RTR', type: 'cidr', def: '10.10.10.2/30' },
  { k: 'RID_HQ', group: 'Туннель GRE', label: 'OSPF router-id HQ-RTR', type: 'ip', def: '1.1.1.1' },
  { k: 'RID_BR', group: 'Туннель GRE', label: 'OSPF router-id BR-RTR', type: 'ip', def: '2.2.2.2' },
  { k: 'RID_FW', group: 'Туннель GRE', label: 'OSPF router-id BR-FW', type: 'ip', def: '3.3.3.3' },

  { k: 'IF_ISP_WAN', group: 'Имена интерфейсов', label: 'ISP: вверх (DHCP)', type: 'text', def: 'ens18' },
  { k: 'IF_ISP_HQ', group: 'Имена интерфейсов', label: 'ISP: к HQ-RTR', type: 'text', def: 'ens19' },
  { k: 'IF_ISP_BR', group: 'Имена интерфейсов', label: 'ISP: к BR-RTR', type: 'text', def: 'ens20' },
  { k: 'IF_HQRTR_WAN', group: 'Имена интерфейсов', label: 'HQ-RTR: к ISP', type: 'text', def: 'ens18' },
  { k: 'IF_HQRTR_LAN', group: 'Имена интерфейсов', label: 'HQ-RTR: один адаптер в HQ-NET (транк)', type: 'text', def: 'ens19' },
  { k: 'IF_BRRTR_WAN', group: 'Имена интерфейсов', label: 'BR-RTR: к ISP', type: 'text', def: 'ens18' },
  { k: 'IF_BRRTR_FW', group: 'Имена интерфейсов', label: 'BR-RTR: к BR-FW', type: 'text', def: 'ens19' },
  { k: 'IF_BRFW_UP', group: 'Имена интерфейсов', label: 'BR-FW: к BR-RTR (uplink)', type: 'text', def: 'ens18' },
  { k: 'IF_BRFW_LAN', group: 'Имена интерфейсов', label: 'BR-FW: к BR-SRV (lan)', type: 'text', def: 'ens19' },
  { k: 'IF_HQSRV', group: 'Имена интерфейсов', label: 'HQ-SRV: интерфейс', type: 'text', def: 'ens18' },
  { k: 'IF_HQCLI', group: 'Имена интерфейсов', label: 'HQ-CLI: интерфейс', type: 'text', def: 'ens18' },
  { k: 'IF_BRSRV', group: 'Имена интерфейсов', label: 'BR-SRV: интерфейс', type: 'text', def: 'ens18' }
];

window.DX_MODULES = {
  1: { title: 'Задание 1 — Настройка сетевой инфраструктуры', short: 'Задание 1 · сеть', meta: 'КИМ 2027 · 11 пунктов · ПА + ГИА ДЭ БУ/ПУ' },
  2: { title: 'Задание 2 — Организация сетевого администрирования', short: 'Задание 2 · ОС и сервисы', meta: 'КИМ 2027 · 9 пунктов · отдельный преднастроенный стенд' },
  3: { title: 'Задание 3 — Эксплуатация объектов сетевой инфраструктуры', short: 'Задание 3 · эксплуатация', meta: 'КИМ 2027 · 9 пунктов · ЦС, мониторинг, печать, бэкап' }
};

/* Таблица 2 из КИМа — ровно три колонки, как в бланке */
window.DX_ADDR = [
  ['HQ-RTR', '{{HQ_RTR_WAN.ip}}', '{{ISP_HQ.ip}}'],
  ['BR-RTR', '{{BR_RTR_WAN.ip}}', '{{ISP_BR.ip}}'],
  ['HQ-SRV', '{{HQ_SRV.ip}}', '{{HQ_RTR_V100.ip}}'],
  ['HQ-CLI', '{{HQ_CLI.ip}}', '{{HQ_RTR_V200.ip}}'],
  ['BR-SRV', '{{BR_SRV.ip}}', '{{BR_SRV_GW}}'],
  ['BR-FW', '{{BR_FW_UP.ip}}', '{{BR_RTR_WAN.ip}}']
];
window.DX_ADDR_HEADERS = ['Имя устройства', 'IP-адрес', 'Шлюз по умолчанию'];

/* Детализация по интерфейсам — для себя, чтобы не путаться */
window.DX_IFACE = [
  ['ISP', '{{IF_ISP_WAN}}', 'DHCP', '—', 'выход в Internet'],
  ['ISP', '{{IF_ISP_HQ}}', '{{ISP_HQ.ip}}', '{{ISP_HQ.mask}}', 'сеть 172.16.1.0/28 к HQ-RTR'],
  ['ISP', '{{IF_ISP_BR}}', '{{ISP_BR.ip}}', '{{ISP_BR.mask}}', 'сеть 172.16.2.0/28 к BR-RTR'],
  ['HQ-RTR', '{{IF_HQRTR_WAN}}', '{{HQ_RTR_WAN.ip}}', '{{HQ_RTR_WAN.mask}}', 'к ISP'],
  ['HQ-RTR', '{{IF_HQRTR_LAN}}.{{VLAN_SRV}}', '{{HQ_RTR_V100.ip}}', '{{HQ_RTR_V100.mask}}', 'VLAN 100, ≤32 хоста'],
  ['HQ-RTR', '{{IF_HQRTR_LAN}}.{{VLAN_CLI}}', '{{HQ_RTR_V200.ip}}', '{{HQ_RTR_V200.mask}}', 'VLAN 200, ≤16 хостов'],
  ['HQ-RTR', '{{IF_HQRTR_LAN}}.{{VLAN_MGT}}', '{{HQ_RTR_V999.ip}}', '{{HQ_RTR_V999.mask}}', 'VLAN 999, ≤8 хостов'],
  ['HQ-RTR', 'gre1', '{{GRE_HQ.ip}}', '{{GRE_HQ.mask}}', 'туннель из 10.10.10.0/24'],
  ['BR-RTR', '{{IF_BRRTR_WAN}}', '{{BR_RTR_WAN.ip}}', '{{BR_RTR_WAN.mask}}', 'к ISP'],
  ['BR-RTR', '{{IF_BRRTR_FW}}', '{{BR_RTR_FW.ip}}', '{{BR_RTR_FW.mask}}', 'FW-NET, минимальная маска'],
  ['BR-RTR', 'gre1', '{{GRE_BR.ip}}', '{{GRE_BR.mask}}', 'туннель до HQ-RTR'],
  ['BR-FW', '{{IF_BRFW_UP}}', '{{BR_FW_UP.ip}}', '{{BR_FW_UP.mask}}', 'к BR-RTR, участник OSPF'],
  ['BR-FW', '{{IF_BRFW_LAN}}', '{{BR_FW_LAN.ip}}', '{{BR_FW_LAN.mask}}', 'BR-NET за экраном'],
  ['HQ-SRV', '{{IF_HQSRV}}', '{{HQ_SRV.ip}}', '{{HQ_SRV.mask}}', 'DNS, веб, RAID, NFS, ЦС, atop'],
  ['BR-SRV', '{{IF_BRSRV}}', '{{BR_SRV.ip}}', '{{BR_SRV.mask}}', 'Samba DC, Ansible, Docker'],
  ['HQ-CLI', '{{IF_HQCLI}}', '{{HQ_CLI.ip}}', '{{HQ_CLI.mask}}', 'DHCP-клиент, доменный']
];
window.DX_IFACE_HEADERS = ['Узел', 'Интерфейс', 'Адрес', 'Маска', 'Назначение'];

/* Таблица 3 из КИМа — записи DNS */
window.DX_DNS = [
  ['HQ-RTR', 'hq-rtr.{{DOMAIN}}', 'A'],
  ['BR-RTR', 'br-rtr.{{DOMAIN}}', 'A'],
  ['BR-FW', 'br-fw.{{DOMAIN}}', 'A'],
  ['HQ-SRV', 'hq-srv.{{DOMAIN}}', 'A, PTR'],
  ['HQ-CLI', 'hq-cli.{{DOMAIN}}', 'A'],
  ['BR-SRV', 'br-srv.{{DOMAIN}}', 'A, PTR'],
  ['ISP (интерфейс в сторону HQ-RTR)', 'docker.{{DOMAIN}}', 'A'],
  ['ISP (интерфейс в сторону BR-RTR)', 'web.{{DOMAIN}}', 'A']
];
window.DX_DNS_HEADERS = ['Устройство', 'Запись', 'Тип'];

window.DX_TASKS = [];

/* ==================== ЗАДАНИЕ 1 ==================== */

window.DX_TASKS.push(
  {
    module: 1, num: 1, title: 'Имена устройств и расчёт IPv4-адресации (VLSM)', devices: ALL7, time: '20 мин',
    why: 'Пункт 1 объединяет два требования: FQDN на каждом узле и адресация по ВLSM с жёсткими рамками ёмкости. Маску считают по формуле 2^n − 2: ≤32 хостов → /27, ≤16 → /28, ≤8 → /29, два адреса → /30. Сети берут из приватного диапазона RFC 1918. Сведения заносят в Таблицу 2 бланка, записи имён — в Таблицу 3.',
    steps: [
      { dev: 'ISP', text: 'Имя узла', cmd: 'hostnamectl set-hostname isp.{{DOMAIN}}\nexec bash' },
      { dev: 'HQ-RTR', text: 'Имя узла', cmd: 'hostnamectl set-hostname hq-rtr.{{DOMAIN}}\nexec bash' },
      { dev: 'BR-RTR', text: 'Имя узла', cmd: 'hostnamectl set-hostname br-rtr.{{DOMAIN}}\nexec bash' },
      { dev: 'BR-FW', text: 'Имя узла', cmd: 'hostnamectl set-hostname br-fw.{{DOMAIN}}\nexec bash' },
      { dev: 'HQ-SRV', text: 'Имя узла', cmd: 'hostnamectl set-hostname hq-srv.{{DOMAIN}}\nexec bash' },
      { dev: 'BR-SRV', text: 'Имя узла', cmd: 'hostnamectl set-hostname br-srv.{{DOMAIN}}\nexec bash' },
      { dev: 'HQ-CLI', text: 'Имя узла', cmd: 'hostnamectl set-hostname hq-cli.{{DOMAIN}}\nexec bash' },
      {
        dev: 'HQ-RTR', text: 'Внутренний адрес VLAN 100 (SRV-NET, не более 32 адресов → /27)',
        cmd: {
          alt: 'mkdir -p /etc/net/ifaces/{{IF_HQRTR_LAN}}.{{VLAN_SRV}}\nprintf "TYPE=vlan\\nHOST={{IF_HQRTR_LAN}}\\nVID={{VLAN_SRV}}\\n" > /etc/net/ifaces/{{IF_HQRTR_LAN}}.{{VLAN_SRV}}/options\necho "{{HQ_RTR_V100}}" > /etc/net/ifaces/{{IF_HQRTR_LAN}}.{{VLAN_SRV}}/ipv4address',
          nm: 'nmcli con add type vlan con-name vlan{{VLAN_SRV}} dev {{IF_HQRTR_LAN}} id {{VLAN_SRV}} ipv4.addresses {{HQ_RTR_V100}} ipv4.method manual\nnmcli con up vlan{{VLAN_SRV}}'
        }
      },
      {
        dev: 'HQ-RTR', text: 'VLAN 200 (CLI-NET, не более 16 адресов → /28)',
        cmd: {
          alt: 'mkdir -p /etc/net/ifaces/{{IF_HQRTR_LAN}}.{{VLAN_CLI}}\nprintf "TYPE=vlan\\nHOST={{IF_HQRTR_LAN}}\\nVID={{VLAN_CLI}}\\n" > /etc/net/ifaces/{{IF_HQRTR_LAN}}.{{VLAN_CLI}}/options\necho "{{HQ_RTR_V200}}" > /etc/net/ifaces/{{IF_HQRTR_LAN}}.{{VLAN_CLI}}/ipv4address',
          nm: 'nmcli con add type vlan con-name vlan{{VLAN_CLI}} dev {{IF_HQRTR_LAN}} id {{VLAN_CLI}} ipv4.addresses {{HQ_RTR_V200}} ipv4.method manual\nnmcli con up vlan{{VLAN_CLI}}'
        }
      },
      {
        dev: 'HQ-RTR', text: 'VLAN 999 (управление, не более 8 адресов → /29)',
        cmd: {
          alt: 'mkdir -p /etc/net/ifaces/{{IF_HQRTR_LAN}}.{{VLAN_MGT}}\nprintf "TYPE=vlan\\nHOST={{IF_HQRTR_LAN}}\\nVID={{VLAN_MGT}}\\n" > /etc/net/ifaces/{{IF_HQRTR_LAN}}.{{VLAN_MGT}}/options\necho "{{HQ_RTR_V999}}" > /etc/net/ifaces/{{IF_HQRTR_LAN}}.{{VLAN_MGT}}/ipv4address\nsystemctl restart network',
          nm: 'nmcli con add type vlan con-name vlan{{VLAN_MGT}} dev {{IF_HQRTR_LAN}} id {{VLAN_MGT}} ipv4.addresses {{HQ_RTR_V999}} ipv4.method manual\nnmcli con up vlan{{VLAN_MGT}}'
        }
      },
      {
        dev: 'BR-RTR', text: 'Интерфейс в сторону BR-FW: сеть с минимально возможной маской → /30',
        cmd: {
          alt: `mkdir -p /etc/net/ifaces/{{IF_BRRTR_FW}}
echo "TYPE=eth" > /etc/net/ifaces/{{IF_BRRTR_FW}}/options
echo "{{BR_RTR_FW}}" > /etc/net/ifaces/{{IF_BRRTR_FW}}/ipv4address
systemctl restart network`,
          nm: 'nmcli con mod "{{IF_BRRTR_FW}}" ipv4.addresses {{BR_RTR_FW}} ipv4.method manual\nnmcli con up "{{IF_BRRTR_FW}}"'
        }
      },
      {
        dev: 'BR-FW', text: 'Uplink к BR-RTR (вторая половина сети /30)',
        cmd: {
          alt: `rm -rf /etc/net/ifaces/{{IF_BRFW_UP}}
mkdir -p /etc/net/ifaces/{{IF_BRFW_UP}}
echo "TYPE=eth" > /etc/net/ifaces/{{IF_BRFW_UP}}/options
echo "{{BR_FW_UP}}" > /etc/net/ifaces/{{IF_BRFW_UP}}/ipv4address
echo "default via {{BR_RTR_FW.ip}}" > /etc/net/ifaces/{{IF_BRFW_UP}}/ipv4route
systemctl restart network`,
          nm: 'nmcli con mod "{{IF_BRFW_UP}}" ipv4.addresses {{BR_FW_UP}} ipv4.gateway {{BR_RTR_FW.ip}} ipv4.method manual\nnmcli con up "{{IF_BRFW_UP}}"'
        }
      },
      {
        dev: 'BR-FW', text: 'Интерфейс в BR-NET: сеть не более 16 адресов → /28',
        cmd: {
          alt: `mkdir -p /etc/net/ifaces/{{IF_BRFW_LAN}}
echo "TYPE=eth" > /etc/net/ifaces/{{IF_BRFW_LAN}}/options
echo "{{BR_FW_LAN}}" > /etc/net/ifaces/{{IF_BRFW_LAN}}/ipv4address
systemctl restart network
ip -c -br a`,
          nm: 'nmcli con mod "{{IF_BRFW_LAN}}" ipv4.addresses {{BR_FW_LAN}} ipv4.method manual\nnmcli con up "{{IF_BRFW_LAN}}"'
        },
        note: 'Шлюз BR-SRV = {{BR_SRV_GW}}: при включённом BR-FW это интерфейс экрана, при выключенном — интерфейс BR-RTR. Переключается кнопками BR-FW в шапке.'
      },
      {
        dev: 'HQ-SRV', text: 'Адрес в VLAN 100, шлюз на HQ-RTR',
        cmd: {
          alt: `rm -rf /etc/net/ifaces/{{IF_HQSRV}}
mkdir -p /etc/net/ifaces/{{IF_HQSRV}}
echo "TYPE=eth" > /etc/net/ifaces/{{IF_HQSRV}}/options
echo "{{HQ_SRV}}" > /etc/net/ifaces/{{IF_HQSRV}}/ipv4address
echo "default via {{HQ_RTR_V100.ip}}" > /etc/net/ifaces/{{IF_HQSRV}}/ipv4route
systemctl restart network`,
          nm: 'nmcli con mod "{{IF_HQSRV}}" ipv4.addresses {{HQ_SRV}} ipv4.gateway {{HQ_RTR_V100.ip}} ipv4.method manual\nnmcli con up "{{IF_HQSRV}}"'
        }
      },
      {
        dev: 'BR-SRV', text: 'Адрес в BR-NET за экраном, шлюз на BR-FW',
        cmd: {
          alt: `rm -rf /etc/net/ifaces/{{IF_BRSRV}}
mkdir -p /etc/net/ifaces/{{IF_BRSRV}}
echo "TYPE=eth" > /etc/net/ifaces/{{IF_BRSRV}}/options
echo "{{BR_SRV}}" > /etc/net/ifaces/{{IF_BRSRV}}/ipv4address
echo "default via {{BR_SRV_GW}}" > /etc/net/ifaces/{{IF_BRSRV}}/ipv4route
systemctl restart network`,
          nm: 'nmcli con mod "{{IF_BRSRV}}" ipv4.addresses {{BR_SRV}} ipv4.gateway {{BR_SRV_GW}} ipv4.method manual\nnmcli con up "{{IF_BRSRV}}"'
        }
      },
      {
        dev: 'HQ-CLI', text: 'Пока DHCP, адрес придёт в пункте 9',
        cmd: {
          alt: 'echo "dhcp" > /etc/net/ifaces/{{IF_HQCLI}}/ipv4address\nsystemctl restart network',
          nm: 'nmcli con mod "{{IF_HQCLI}}" ipv4.method auto\nnmcli con up "{{IF_HQCLI}}"'
        }
      }
    ],
    check: [
      { dev: 'любой узел', cmd: 'hostname -f', expect: 'полное имя вида br-fw.{{DOMAIN}}' },
      { dev: 'любой узел', cmd: 'ip -c -br a', expect: 'адрес и маска соответствуют Таблице 2' },
      { dev: 'HQ-RTR', cmd: 'ip -c r', expect: 'есть default via {{ISP_HQ.ip}}' }
    ],
    report: [
      { req: 'Таблица 2', cmd: 'ip -c -br a\nip route', text: 'сведения об адресах заносят в Таблицу 2 бланка, пример оформления — Приложение 3' }
    ],
    pitfall: 'Типичный проигрыш на этом пункте — маска «на глаз»: VLAN 200 с /27 формально даёт 30 адресов, а требуется не более 16, и эксперт снимает балл за неверный расчёт VLSM. И вторая ошибка: у HQ-RTR три VLAN-подынтерфейса на ОДНОМ адаптере (пункт 4), отдельный порт на каждый VLAN делать нельзя.'
  },
  {
    module: 1, num: 2, title: 'ISP: доступ в Интернет, адресация каналов и динамическая трансляция портов', devices: ['ISP'], time: '10 мин',
    why: 'ISP — это «провайдер»: вверх он получает адрес по DHCP от магистрального канала, вниз смотрит в две фиксированные сети 172.16.1.0/28 (к HQ-RTR) и 172.16.2.0/28 (к BR-RTR), и именно на нём выполняется динамическая трансляция портов (SNAT/MASQUERADE), чтобы оба офиса вышли в Интернет.',
    steps: [
      {
        dev: 'ISP', text: 'WAN — адрес по DHCP от магистрального провайдера',
        cmd: {
          alt: 'rm -rf /etc/net/ifaces/{{IF_ISP_WAN}}\nmkdir -p /etc/net/ifaces/{{IF_ISP_WAN}}\necho "TYPE=eth" > /etc/net/ifaces/{{IF_ISP_WAN}}/options\necho "dhcp" > /etc/net/ifaces/{{IF_ISP_WAN}}/ipv4address\nsystemctl restart network',
          nm: 'nmcli con mod "{{IF_ISP_WAN}}" ipv4.method auto\nnmcli con up "{{IF_ISP_WAN}}"'
        }
      },
      {
        dev: 'ISP', text: 'Канал в сторону HQ-RTR: сеть 172.16.1.0/28',
        cmd: {
          alt: 'mkdir -p /etc/net/ifaces/{{IF_ISP_HQ}}\necho "TYPE=eth" > /etc/net/ifaces/{{IF_ISP_HQ}}/options\necho "{{ISP_HQ}}" > /etc/net/ifaces/{{IF_ISP_HQ}}/ipv4address',
          nm: 'nmcli con mod "{{IF_ISP_HQ}}" ipv4.addresses {{ISP_HQ}} ipv4.method manual\nnmcli con up "{{IF_ISP_HQ}}"'
        }
      },
      {
        dev: 'ISP', text: 'Канал в сторону BR-RTR: сеть 172.16.2.0/28',
        cmd: {
          alt: 'mkdir -p /etc/net/ifaces/{{IF_ISP_BR}}\necho "TYPE=eth" > /etc/net/ifaces/{{IF_ISP_BR}}/options\necho "{{ISP_BR}}" > /etc/net/ifaces/{{IF_ISP_BR}}/ipv4address\nsystemctl restart network',
          nm: 'nmcli con mod "{{IF_ISP_BR}}" ipv4.addresses {{ISP_BR}} ipv4.method manual\nnmcli con up "{{IF_ISP_BR}}"'
        }
      },
      {
        dev: 'ISP', text: 'Маршрут по умолчанию и DNS (если требуется заданием)',
        cmd: 'cat /etc/resolv.conf\nip route | grep default'
      },
      {
        dev: 'ISP', text: 'Динамическая трансляция портов для HQ-RTR и BR-RTR',
        cmd: `echo "net.ipv4.ip_forward = 1" >> /etc/sysctl.conf
sysctl -p
apt-get install -y iptables iptables-service
iptables -t nat -A POSTROUTING -o {{IF_ISP_WAN}} -j MASQUERADE
service iptables save
systemctl enable --now iptables`
      },
      {
        dev: 'HQ-RTR', text: 'Шлюз на ISP и проверка канала',
        cmd: {
          alt: `rm -rf /etc/net/ifaces/{{IF_HQRTR_WAN}}
mkdir -p /etc/net/ifaces/{{IF_HQRTR_WAN}}
echo "TYPE=eth" > /etc/net/ifaces/{{IF_HQRTR_WAN}}/options
echo "{{HQ_RTR_WAN}}" > /etc/net/ifaces/{{IF_HQRTR_WAN}}/ipv4address
echo "default via {{ISP_HQ.ip}}" > /etc/net/ifaces/{{IF_HQRTR_WAN}}/ipv4route
echo "nameserver {{EXT_DNS}}" > /etc/net/ifaces/{{IF_HQRTR_WAN}}/resolv.conf
systemctl restart network
ping -c3 {{ISP_HQ.ip}}`,
          nm: 'nmcli con mod "{{IF_HQRTR_WAN}}" ipv4.addresses {{HQ_RTR_WAN}} ipv4.gateway {{ISP_HQ.ip}} ipv4.dns "{{EXT_DNS}}" ipv4.method manual\nnmcli con up "{{IF_HQRTR_WAN}}"\nping -c3 {{ISP_HQ.ip}}'
        }
      },
      {
        dev: 'BR-RTR', text: 'Шлюз на ISP и проверка канала',
        cmd: {
          alt: `rm -rf /etc/net/ifaces/{{IF_BRRTR_WAN}}
mkdir -p /etc/net/ifaces/{{IF_BRRTR_WAN}}
echo "TYPE=eth" > /etc/net/ifaces/{{IF_BRRTR_WAN}}/options
echo "{{BR_RTR_WAN}}" > /etc/net/ifaces/{{IF_BRRTR_WAN}}/ipv4address
echo "default via {{ISP_BR.ip}}" > /etc/net/ifaces/{{IF_BRRTR_WAN}}/ipv4route
echo "nameserver {{EXT_DNS}}" > /etc/net/ifaces/{{IF_BRRTR_WAN}}/resolv.conf
systemctl restart network
ping -c3 {{ISP_BR.ip}}`,
          nm: 'nmcli con mod "{{IF_BRRTR_WAN}}" ipv4.addresses {{BR_RTR_WAN}} ipv4.gateway {{ISP_BR.ip}} ipv4.dns "{{EXT_DNS}}" ipv4.method manual\nnmcli con up "{{IF_BRRTR_WAN}}"\nping -c3 {{ISP_BR.ip}}'
        }
      }
    ],
    check: [
      { dev: 'ISP', cmd: 'iptables -t nat -L POSTROUTING -n -v', expect: 'правило MASQUERADE на WAN-интерфейс' },
      { dev: 'HQ-RTR', cmd: 'ping -c3 8.8.8.8', expect: 'Интернет есть' },
      { dev: 'BR-RTR', cmd: 'ping -c3 8.8.8.8', expect: 'и со стороны BR' }
    ],
    report: [{ req: 'пункт 2', cmd: 'ip -c -br a\niptables -t nat -L POSTROUTING -n -v\nping -c4 8.8.8.8' }],
    pitfall: 'Забывают включить ip_forward на ISP — тогда офисы пингуют самого провайдера, но в Интернет не выходят. И ставят MASQUERADE на внутренний интерфейс (-i вместо -o): адрес не подменяется, симметричный ответ не возвращается.'
  },
  {
    module: 1, num: 3, title: 'Локальные учётные записи sshuser и net_admin', devices: RTRS.concat(SRVS), time: '8 мин',
    why: 'По КИМу: sshuser — на серверах HQ-SRV и BR-SRV с UID 2027 и правом sudo без пароля; net_admin — на маршрутизаторах HQ-RTR и BR-RTR (на Linux тоже sudo без пароля; в варианте EcoRouter ему дают максимальные привилегии, но мы ведём Linux).',
    steps: SRVS.map(function (d) {
      return {
        dev: d, text: 'Пользователь sshuser, UID 2027',
        cmd: `useradd -u {{SSH_UID}} -m -s /bin/bash sshuser
echo "sshuser:{{PASS}}" | chpasswd
usermod -aG wheel sshuser
echo "sshuser ALL=(ALL:ALL) NOPASSWD: ALL" > /etc/sudoers.d/sshuser
chmod 440 /etc/sudoers.d/sshuser`
      };
    }).concat(RTRS.map(function (d) {
      return {
        dev: d, text: 'Пользователь net_admin',
        cmd: `useradd -m -s /bin/bash net_admin
echo "net_admin:{{PASS}}" | chpasswd
usermod -aG wheel net_admin
echo "net_admin ALL=(ALL:ALL) NOPASSWD: ALL" > /etc/sudoers.d/net_admin
chmod 440 /etc/sudoers.d/net_admin`
      };
    })),
    check: [
      { dev: 'HQ-SRV', cmd: 'id sshuser', expect: 'uid={{SSH_UID}}(sshuser) ... wheel' },
      { dev: 'HQ-RTR', cmd: 'sudo -l -U net_admin', expect: '(ALL) NOPASSWD: ALL' }
    ],
    report: [{ req: 'пункт 3', cmd: 'id sshuser\nid net_admin\nsudo -l -U net_admin' }],
    pitfall: 'UID ставят 2026 по привычке прошлого года — в этом КИМе идентификатор 2027, и это отдельный проверяемый критерий. Файл в /etc/sudoers.d/ без chmod 440 sudo не читает.'
  },
  {
    module: 1, num: 4, title: 'Коммутация в сегменте HQ: VLAN 100 / 200 / 999 с одного адаптера', devices: ['HQ-RTR', 'HQ-SRV', 'HQ-CLI', 'HQ-SW'], time: '12 мин',
    why: 'Требование КИМа жёсткое: маршрутизация между всеми тремя VLAN на HQ-RTR должна идти через ОДИН сетевой адаптер ВМ (или один физический порт) — классический router-on-a-stick. HQ-SW при этом должен пропускать тегированный трафик (802.1Q) и отдавать портам сервера и клиента свои VLAN.',
    steps: [
      {
        dev: 'HQ-RTR', text: 'Поднять транк-адаптер без адреса',
        cmd: {
          alt: 'mkdir -p /etc/net/ifaces/{{IF_HQRTR_LAN}}\necho "TYPE=eth" > /etc/net/ifaces/{{IF_HQRTR_LAN}}/options\nip link set {{IF_HQRTR_LAN}} up',
          nm: 'nmcli con mod "{{IF_HQRTR_LAN}}" ipv4.method disabled\nnmcli con up "{{IF_HQRTR_LAN}}"'
        },
        note: 'Адреса подынтерфейсов VLAN уже проставлены в пункте 1 — здесь важно, что на базовом {{IF_HQRTR_LAN}} своего IPv4 нет.'
      },
      {
        dev: 'HQ-SW', text: 'Пропустить VLAN: варианты реализации',
        cmd: 'то есть виртуальный коммутатор в стенде',
        note: 'В Proxmox роль HQ-SW обычно выполняет linux bridge с vlan-aware=1 (Node → System → Network → Bridge → VLAN aware), тогда тег ставится прямо на адаптере ВМ: HQ-SRV → VLAN Tag {{VLAN_SRV}}, HQ-CLI → VLAN Tag {{VLAN_CLI}}, а адаптер HQ-RTR — без тега (транк). Если в стенде развёрнута отдельная ВМ коммутатора — настраивают порты в её web-интерфейсе: access {{VLAN_SRV}} / access {{VLAN_CLI}} / trunk 100,200,999.'
      },
      {
        dev: 'HQ-SRV', text: 'Сервер — без VLAN-настроек в ОС',
        cmd: 'ip -c -br a',
        note: 'Разтегирование делает коммутатор или bridge. На HQ-SRV остаётся обычный {{IF_HQSRV}} с адресом {{HQ_SRV}} из пункта 1.'
      },
      {
        dev: 'HQ-CLI', text: 'Клиент — тоже без VLAN в ОС',
        cmd: 'ip -c -br a',
        note: 'HQ-CLI попадает в VLAN 200 на порту коммутатора; в ОС интерфейс обычный, адрес получит по DHCP в пункте 9.'
      }
    ],
    check: [
      { dev: 'HQ-RTR', cmd: 'ip -c -br a', expect: 'три подынтерфейса .{{VLAN_SRV}} / .{{VLAN_CLI}} / .{{VLAN_MGT}} на одном базовом {{IF_HQRTR_LAN}}' },
      { dev: 'HQ-RTR', cmd: 'ping -c3 {{HQ_SRV.ip}}', expect: 'VLAN 100 доступен' },
      { dev: 'HQ-SRV', cmd: 'ping -c3 {{HQ_RTR_V200.ip}}', expect: 'маршрутизация между VLAN работает' }
    ],
    report: [{ req: 'пункт 4 — сведения о настройке коммутации', cmd: 'ip -c -br a\ncat /etc/net/ifaces/{{IF_HQRTR_LAN}}.{{VLAN_SRV}}/options' }],
    pitfall: 'Ставят отдельный адаптер ВМ на каждый VLAN — формально связность есть, но требование «один сетевой адаптер» не выполнено, балл снимут. Второй промах: на HQ-SRV в ОС рисуют VLAN-интерфейс, тогда как тег должен снимать коммутатор/bridge.'
  },
  {
    module: 1, num: 5, title: 'Безопасный удалённый доступ: SSH на порт 2027', devices: SRVS, time: '8 мин',
    why: 'Три проверяемых требования: нестандартный порт 2027, доступ только для sshuser, не более двух попыток входа и баннер «Authorized access only». В ALT Linux конфиг лежит в /etc/openssh/sshd_config (не /etc/ssh), служба — sshd.',
    steps: SRVS.map(function (d) {
      return {
        dev: d, text: 'Настроить sshd',
        cmd: `printf "Port {{SSH_PORT}}\\nAllowUsers sshuser\\nMaxAuthTries 2\\nBanner /etc/openssh/banner\\n" >> /etc/openssh/sshd_config
echo "Authorized access only" > /etc/openssh/banner
sshd -t
systemctl enable --now sshd
systemctl restart sshd`,
        note: 'Перед restart — обязательно sshd -t. И держи открытой консоль ВМ: при битом конфиге служба не поднимется, а SSH-доступ ты уже перенёс на другой порт.'
      };
    }),
    check: [
      { dev: 'HQ-SRV', cmd: 'ss -tlnp | grep {{SSH_PORT}}', expect: 'sshd слушает {{SSH_PORT}}' },
      { dev: 'HQ-RTR', cmd: 'ssh -p {{SSH_PORT}} sshuser@{{HQ_SRV.ip}}', expect: 'запрашивает пароль и показывает баннер' },
      { dev: 'HQ-RTR', cmd: 'ssh -p 22 sshuser@{{HQ_SRV.ip}}', expect: 'отказано — стандартный порт закрыт' }
    ],
    report: [{ req: 'пункт 5', cmd: 'ss -tlnp | grep sshd\nssh -p {{SSH_PORT}} sshuser@{{HQ_SRV.ip}}' }],
    pitfall: 'Проверяющий часто подключается именно по 2027 — если оставишь и Port 22, формально условие «исключительно» не нарушено, но Banner и MaxAuthTries должны быть активны, а не закомментированы. И не забудьте, что firewall позже должен пропускать 2027, а не 22.'
  },
  {
    module: 1, num: 6, title: 'IP-туннель GRE между HQ и BR', devices: RTRS, time: '10 мин',
    why: 'Между офисами на HQ-RTR и BR-RTR конфигурируется ip-туннель протокола GRE. Диапазон задан: сеть 10.10.10.0/24, а внутри неё берут минимально возможную маску под сети туннеля — это /30 (два адреса). Сведения о туннеле заносят в отчёт.',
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
          nm: `nmcli con add type ip-tunnel con-name gre1 ifname gre1 mode gre local {{HQ_RTR_WAN.ip}} remote {{BR_RTR_WAN.ip}}
nmcli con mod gre1 ipv4.addresses {{GRE_HQ}} ipv4.method manual
nmcli con up gre1`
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
          nm: `nmcli con add type ip-tunnel con-name gre1 ifname gre1 mode gre local {{BR_RTR_WAN.ip}} remote {{HQ_RTR_WAN.ip}}
nmcli con mod gre1 ipv4.addresses {{GRE_BR}} ipv4.method manual
nmcli con up gre1`
        }
      }
    ],
    check: [
      { dev: 'HQ-RTR', cmd: 'ip -c -br a show gre1', expect: 'gre1 UP, адрес {{GRE_HQ}}' },
      { dev: 'HQ-RTR', cmd: 'ping -c3 {{GRE_BR.ip}}', expect: 'туннель работает' },
      { dev: 'BR-RTR', cmd: 'ping -c3 {{GRE_HQ.ip}}', expect: 'и в обратную сторону' }
    ],
    report: [{ req: 'пункт 6 — сведения о туннеле', cmd: 'ip -c -br -4 a | grep gre\ncat /etc/net/ifaces/gre1/options\nping -c4 {{GRE_BR.ip}}' }],
    pitfall: 'Берут /31 или /29: /31 допустим технически, но требование «минимально возможная маска подсети» для двух узлов в этом КИМе трактуется как /30 из диапазона 10.10.10.0/24. И путают local/remote — туннель поднят, ping не идёт.'
  },
  {
    module: 1, num: 7, title: 'Динамическая маршрутизация OSPF: HQ-RTR, BR-RTR и BR-FW', devices: RTRS.concat(['BR-FW']), time: '18 мин',
    why: 'Сети одного офиса должны быть доступны из другого. Протокол — OSPF, разрешён только на интерфейсах туннеля у роутеров, а на BR-FW участвует в OSPF лишь интерфейс в сторону BR-RTR (то есть BR-FW — сосед BR-RTR по FW-NET, но не по BR-NET). Аутентификация MD5 с паролем из условия — на HQ-RTR и BR-RTR.',
    steps: [
      {
        dev: 'HQ-RTR', text: 'Установить и включить FRR',
        cmd: 'apt-get update\napt-get install -y frr\nsed -i "s/ospfd=no/ospfd=yes/" /etc/frr/daemons\nsystemctl enable --now frr\nvtysh -c "show version"'
      },
      {
        dev: 'HQ-RTR', text: 'Конфигурация OSPF',
        cmd: 'vtysh',
        file: {
          path: 'режим vtysh (config terminal)',
          body: 'configure terminal\nrouter ospf\n ospf router-id {{RID_HQ}}\n network {{GRE_HQ.net}}/{{GRE_HQ.pfx}} area {{OSPF_AREA}}\n redistribute connected\n passive-interface default\n no passive-interface gre1\n!\ninterface gre1\n ip ospf authentication message-digest\n ip ospf message-digest-key 1 md5 {{PASS}}\nend\nwrite memory\nexit'
        }
      },
      {
        dev: 'BR-RTR', text: 'FRR на BR-RTR',
        cmd: 'apt-get install -y frr\nsed -i "s/ospfd=no/ospfd=yes/" /etc/frr/daemons\nsystemctl enable --now frr\nvtysh',
        file: {
          path: 'режим vtysh (config terminal)',
          body: 'configure terminal\nrouter ospf\n ospf router-id {{RID_BR}}\n network {{GRE_HQ.net}}/{{GRE_HQ.pfx}} area {{OSPF_AREA}}\n network {{BR_RTR_FW.net}}/{{BR_RTR_FW.pfx}} area {{OSPF_AREA}}\n redistribute connected\n passive-interface default\n no passive-interface gre1\n no passive-interface {{IF_BRRTR_FW}}\n!\ninterface gre1\n ip ospf authentication message-digest\n ip ospf message-digest-key 1 md5 {{PASS}}\nend\nwrite memory\nexit'
        },
        note: 'На BR-RTR активными (не passive) делают ДВА интерфейса: gre1 — сосед с HQ-RTR, {{IF_BRRTR_FW}} — сосед с BR-FW. Аутентификация MD5 при этом требуется заданием только на туннельных интерфейсах роутеров.'
      },
      {
        dev: 'BR-FW', text: 'OSPFD на экране (реализация на Linux)',
        cmd: 'apt-get install -y frr\nsed -i "s/ospfd=no/ospfd=yes/" /etc/frr/daemons\nsystemctl enable --now frr\nvtysh',
        file: {
          path: 'режим vtysh (config terminal)',
          body: 'configure terminal\nrouter ospf\n ospf router-id {{RID_FW}}\n network {{BR_RTR_FW.net}}/{{BR_RTR_FW.pfx}} area {{OSPF_AREA}}\n redistribute connected\n passive-interface default\n no passive-interface {{IF_BRFW_UP}}\nend\nwrite memory\nexit'
        },
        note: 'Ровно одно требование КИМа: на BR-FW в OSPF участвует только интерфейс в сторону BR-RTR. Поэтому {{IF_BRFW_LAN}} (BR-NET) остаётся passive, и сеть за экраном не анонсируется лишний раз — её BR-FW знает как directly connected.'
      },
      {
        dev: 'BR-FW', text: 'Разрешить OSPF-трафик на экране',
        cmd: 'iptables -A INPUT -i {{IF_BRFW_UP}} -p ospf -j ACCEPT\niptables -A FORWARD -j ACCEPT\nservice iptables save',
        note: 'Если на BR-FW уже включён фильтр по умолчанию DROP — правило добавляешь ДО смены политики, иначе соседство не поднимется и чинить придётся через консоль ВМ.'
      }
    ],
    check: [
      { dev: 'HQ-RTR', cmd: 'vtysh -c "show ip ospf neighbor"', expect: 'FULL с BR-RTR через 30–40 секунд' },
      { dev: 'BR-RTR', cmd: 'vtysh -c "show ip ospf neighbor"', expect: 'ДВА соседа: HQ-RTR (через gre1) и BR-FW (через {{IF_BRRTR_FW}})' },
      { dev: 'BR-FW', cmd: 'vtysh -c "show ip route ospf"', expect: 'сети HQ и туннеля, но не BR-NET как чужая' },
      { dev: 'HQ-RTR', cmd: 'ping -c3 {{BR_SRV.ip}}', expect: 'сквозная доступность через туннель и экран' }
    ],
    report: [
      { req: 'пункт 7 — настройка и защита протокола', cmd: 'vtysh -c "show ip ospf neighbor"\nvtysh -c "show ip route ospf"\nvtysh -c "show running-config"' }
    ],
    pitfall: 'Забывают write memory — после перезагрузки FRR пустой. Не снимают passive с нужных интерфейсов — соседство висит в Init/2-Way. Router-id одинаковый у двух узлов — соседство не поднимется вовсе. И на BR-FW часто «для надёжности» включают OSPF на оба интерфейса — это прямое нарушение условия.'
  },
  {
    module: 1, num: 8, title: 'Динамическая трансляция адресов на HQ-RTR и BR-RTR', devices: RTRS, time: '8 мин',
    why: 'Отдельный пункт КИМа: оба офиса должны выходить в Интернет через свои маршрутизаторы. На HQ-RTR это MASQUERADE наружу с WAN-интерфейса, на BR-RTR — то же самое, но трафик из BR-NET приходит через BR-FW, поэтому на роутере достаточно подменить адрес на исходящем канале к ISP.',
    steps: RTRS.map(function (d) {
      var wan = d === 'HQ-RTR' ? '{{IF_HQRTR_WAN}}' : '{{IF_BRRTR_WAN}}';
      var lan = d === 'HQ-RTR' ? '{{IF_HQRTR_LAN}}.{{VLAN_CLI}}' : '{{IF_BRRTR_FW}}';
      var tpl = `echo "net.ipv4.ip_forward = 1" >> /etc/sysctl.conf
sysctl -p
apt-get install -y iptables iptables-service
iptables -t nat -A POSTROUTING -o @WAN@ -j MASQUERADE
iptables -A FORWARD -i @LAN@ -o @WAN@ -j ACCEPT
service iptables save
systemctl enable --now iptables`;
      return {
        dev: d, text: 'Форвардинг + NAT в сторону ISP',
        cmd: tpl.replace(/@WAN@/g, wan).replace(/@LAN@/g, lan)
      };
    }),
    check: [
      { dev: 'HQ-RTR', cmd: 'cat /proc/sys/net/ipv4/ip_forward', expect: '1' },
      { dev: 'HQ-SRV', cmd: 'ping -c3 8.8.8.8', expect: 'Интернет из HQ' },
      { dev: 'BR-SRV', cmd: 'ping -c3 8.8.8.8', expect: 'Интернет из BR — путь через BR-FW и BR-RTR' }
    ],
    report: [{ req: 'пункт 8', cmd: 'iptables -t nat -L POSTROUTING -n -v' }],
    pitfall: 'Проверяя доступ из BR-SRV, не забудь, что между ним и BR-RTR стоит экран: если на BR-FW позже включишь DROP без разрешений, Интернет «пропадёт в модуле 3», и искать будут не там, где сломалось.'
  },
  {
    module: 1, num: 9, title: 'DHCP для сети HQ-CLI', devices: ['HQ-RTR', 'HQ-CLI'], time: '10 мин',
    why: 'Сервер DHCP — HQ-RTR, клиент — HQ-CLI. КИМ требует явно: настроить нужную подсеть, ИСКЛЮЧИТЬ из выдачи адрес маршрутизатора, шлюз по умолчанию — адрес HQ-RTR, DNS — адрес HQ-SRV, суффикс au-team.irpo. Отсюда пул начинается со следующего после шлюза адреса.',
    steps: [
      { dev: 'HQ-RTR', text: 'Установить пакет', cmd: 'apt-get install -y dhcp-server' },
      {
        dev: 'HQ-RTR', text: 'Описать подсеть и параметры',
        cmd: 'vim /etc/dhcp/dhcpd.conf',
        file: {
          path: '/etc/dhcp/dhcpd.conf',
          body: 'option domain-name "{{DOMAIN}}";\noption domain-name-servers {{HQ_SRV.ip}};\ndefault-lease-time 600;\nmax-lease-time 7200;\nauthoritative;\n\nsubnet {{HQ_RTR_V200.net}} netmask {{HQ_RTR_V200.mask}} {\n  range {{DHCP_FROM}} {{DHCP_TO}};\n  option routers {{HQ_RTR_V200.ip}};\n}'
        },
        note: 'Пул {{DHCP_FROM}}–{{DHCP_TO}} намеренно НЕ включает {{HQ_RTR_V200.ip}} — адрес маршрутизатора исключают из выдачи. Для /28 это ещё и весь диапазон полезных адресов кроме broadcast.'
      },
      {
        dev: 'HQ-RTR', text: 'Привязать к интерфейсу VLAN 200 и запустить',
        cmd: `sed -i "s/^DHCPDARGS=.*/DHCPDARGS='{{IF_HQRTR_LAN}}.{{VLAN_CLI}}'/g" /etc/sysconfig/dhcpd
systemctl enable --now dhcpd
systemctl status dhcpd --no-pager`,
        note: 'В ALT переменная может называться DHCPD_ARGS или DHCPDv4_ARGS — сначала посмотри содержимое /etc/sysconfig/dhcpd, потом правь.'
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
      { dev: 'HQ-RTR', cmd: 'journalctl -eu dhcpd -n 20 --no-pager', expect: 'active (running), ошибок нет' },
      { dev: 'HQ-CLI', cmd: 'ip -c -br a', expect: 'адрес из {{DHCP_FROM}}–{{DHCP_TO}}, не {{HQ_RTR_V200.ip}}' },
      { dev: 'HQ-CLI', cmd: 'cat /etc/resolv.conf', expect: 'nameserver {{HQ_SRV.ip}} и суффикс {{DOMAIN}}' }
    ],
    report: [{ req: 'пункт 9 — сведения о настройке протокола', cmd: 'systemctl status dhcpd --no-pager\njournalctl -eu dhcpd -n 20 --no-pager' }, { req: 'на клиенте', cmd: 'ip -c -br a\ncat /etc/resolv.conf' }],
    pitfall: 'Пул, включающий адрес маршрутизатора, — прямой минус за «исключите из выдачи адрес маршрутизатора». И пул вне подсети /28 (например .10–.30, как при /27) — dhcpd стартует и молчит.'
  },
  {
    module: 1, num: 10, title: 'DNS: основной сервер на HQ-SRV, Таблица 3 записей', devices: ['HQ-SRV', 'HQ-CLI'], time: '15 мин',
    why: 'HQ-SRV разрешает имена устройств в адреса и обратно по Таблице 3 КИМа. Обратные записи (PTR) требуются только для hq-srv и br-srv — это единственные узлы с типом «A, PTR». Пересылка — на любой общедоступный DNS (77.88.8.7, 77.88.8.3).',
    steps: [
      { dev: 'HQ-SRV', text: 'Установить BIND', cmd: 'apt-get install -y bind\nsystemctl enable named' },
      {
        dev: 'HQ-SRV', text: 'Главный конфигурационный файл',
        cmd: 'vim /etc/bind/named.conf',
        file: {
          path: '/etc/bind/named.conf',
          body: 'options {\n    directory "/var/bind";\n    listen-on { any; };\n    allow-query { any; };\n    recursion yes;\n    forwarders { {{EXT_DNS}}; 77.88.8.3; };\n    forward first;\n};\n\nzone "{{DOMAIN}}" IN {\n    type master;\n    file "/etc/bind/{{DOMAIN}}.zone";\n};\n\nzone "{{HQ_RTR_V100.rev}}.in-addr.arpa" IN {\n    type master;\n    file "/etc/bind/{{HQ_RTR_V100.rev}}.rev";\n};'
        }
      },
      {
        dev: 'HQ-SRV', text: 'Прямая зона — по Таблице 3',
        cmd: 'vim /etc/bind/{{DOMAIN}}.zone',
        file: {
          path: '/etc/bind/{{DOMAIN}}.zone',
          body: '$TTL 86400\n@   IN SOA hq-srv.{{DOMAIN}}. admin.{{DOMAIN}}. (\n        2027010101 ; serial YYYYMMDDNN\n        3600       ; refresh\n        1800       ; retry\n        604800     ; expire\n        86400 )    ; minimum\n\n@       IN  NS  hq-srv.{{DOMAIN}}.\n\nhq-rtr  IN  A   {{HQ_RTR_V100.ip}}\nbr-rtr  IN  A   {{BR_RTR_WAN.ip}}\nbr-fw   IN  A   {{BR_FW_UP.ip}}\nhq-srv  IN  A   {{HQ_SRV.ip}}\nhq-cli  IN  A   {{HQ_CLI.ip}}\nbr-srv  IN  A   {{BR_SRV.ip}}\ndocker  IN  A   {{ISP_HQ.ip}}\nweb     IN  A   {{ISP_BR.ip}}'
        },
        note: 'br-fw и hq-cli — обычные A. PTR в этой зоне не нужен: обратные записи живут в отдельной зоне и, по Таблице 3, требуются только для hq-srv и br-srv. Адрес br-srv в A-записи — {{BR_SRV.ip}}, он за экраном.'
      },
      {
        dev: 'HQ-SRV', text: 'Обратная зона — только для серверов',
        cmd: 'vim /etc/bind/{{HQ_RTR_V100.rev}}.rev',
        file: {
          path: '/etc/bind/{{HQ_RTR_V100.rev}}.rev',
          body: '$TTL 86400\n@   IN SOA hq-srv.{{DOMAIN}}. admin.{{DOMAIN}}. (\n        2027010101 3600 1800 604800 86400 )\n@   IN  NS   hq-srv.{{DOMAIN}}.\n2   IN  PTR  hq-srv.{{DOMAIN}}.'
        },
        note: 'PTR для br-srv ({{BR_SRV.ip}}) попадает в другую сеть ({{BR_FW_LAN.net}}) — если эксперт требует обратную запись и на br-srv, добавь отдельную зону {{BR_SRV.rev}}.in-addr.arpa с записью 2 IN PTR br-srv.{{DOMAIN}}.'
      },
      { dev: 'HQ-SRV', text: 'Проверить конфиг и перезапустить', cmd: 'named-checkconf /etc/bind/named.conf\nnamed-checkzone {{DOMAIN}} /etc/bind/{{DOMAIN}}.zone\nsystemctl restart named' },
      {
        dev: 'HQ-CLI', text: 'Указать DNS и проверить',
        cmd: {
          alt: 'echo "nameserver {{HQ_SRV.ip}}" > /etc/resolv.conf\nhost br-fw.{{DOMAIN}}',
          nm: 'nmcli con mod "{{IF_HQCLI}}" ipv4.dns "{{HQ_SRV.ip}}"\nnmcli con up "{{IF_HQCLI}}"\nhost br-fw.{{DOMAIN}}'
        }
      }
    ],
    check: [
      { dev: 'HQ-SRV', cmd: 'nslookup hq-srv.{{DOMAIN}} 127.0.0.1', expect: '{{HQ_SRV.ip}}' },
      { dev: 'HQ-SRV', cmd: 'dig -x {{HQ_SRV.ip}} @127.0.0.1 +short', expect: 'hq-srv.{{DOMAIN}} (PTR есть)' },
      { dev: 'HQ-CLI', cmd: 'host br-fw.{{DOMAIN}}', expect: '{{BR_FW_UP.ip}}' },
      { dev: 'HQ-CLI', cmd: 'host web.{{DOMAIN}}', expect: '{{ISP_BR.ip}} — интерфейс ISP в сторону BR-RTR' }
    ],
    report: [{ req: 'пункт 10', cmd: 'nslookup hq-srv.{{DOMAIN}}\nnslookup br-fw.{{DOMAIN}}\ndig -x {{HQ_SRV.ip}} +short' }],
    pitfall: 'Забывают точку в конце имён в NS/SOA/PTR — BIND падает с «not a valid name». Не поднимают serial после правки — кэш отдаёт старые ответы. И ставят docker/web на адреса роутеров вместо интерфейсов ISP: по Таблице 3 это именно интерфейсы провайдера в сторону HQ-RTR и BR-RTR.'
  },
  {
    module: 1, num: 11, title: 'Часовой пояс на всех устройствах, кроме HQ-SW', devices: ALL7, time: '3 мин',
    why: 'Пояс ставят по месту проведения экзамена. В КИМе отдельно оговорено исключение: виртуальный коммутатор HQ-SW настраивать не нужно. Время влияет на Kerberos (ввод в домен во втором задании) и на валидность сертификатов в третьем.',
    steps: HOSTS.map(function (h) {
      return { dev: h[0], text: 'Пояс площадки', cmd: 'timedatectl set-timezone {{TZ}}\ntimedatectl | head -4' };
    }),
    check: [{ dev: 'любой узел', cmd: 'timedatectl', expect: 'Time zone: {{TZ}}' }, { dev: 'любой узел', cmd: 'date', expect: 'одинаковое время на всех семи' }],
    report: [{ req: 'пункт 11', cmd: 'timedatectl' }],
    pitfall: 'HQ-SW не настраиваем — это прямо сказано в задании. А вот BR-FW не забываем: в прошлом году его в списке не было, и по привычке его пропускают, а потом Kerberos ругается на clock skew.'
  },
  {
    module: 1, num: 0, title: 'Итоговая проверка задания 1', devices: ['HQ-CLI', 'BR-SRV'], time: '5 мин',
    why: 'Сквозной прогон с двух концов: клиент HQ получает адрес, ходит в свой и чужой офис, в Интернет и разбирает имена; из BR-NET путь идёт через экран.',
    steps: [
      { dev: 'HQ-CLI', text: 'Проверки с клиента HQ', cmd: 'ip -c -br a\nping -c2 {{HQ_RTR_V100.ip}}\nping -c2 {{HQ_SRV.ip}}\nping -c2 {{BR_SRV.ip}}\nping -c2 {{BR_FW_UP.ip}}\nping -c2 8.8.8.8\nnslookup hq-srv.{{DOMAIN}}\nnslookup br-fw.{{DOMAIN}}\nssh -p {{SSH_PORT}} sshuser@{{HQ_SRV.ip}}' },
      { dev: 'BR-SRV', text: 'Проверки из-за экрана', cmd: 'ip -c -br a\nping -c2 {{BR_SRV_GW}}\nping -c2 {{HQ_SRV.ip}}\nping -c2 8.8.8.8' }
    ],
    report: [{ req: 'финал задания 1', cmd: 'ping -c4 {{BR_SRV.ip}}\nnslookup br-fw.{{DOMAIN}}' }]
  }
);

/* ==================== ЗАДАНИЕ 2 ==================== */
/* Команды сверены с методичкой КОД 09.02.06-1-2026 (sysahelper): имена пакетов
   и служб ALT Linux — task-samba-dc, mdadm, nfs-server/nfs-utils/nfs-clients,
   docker-engine + docker-compose-v2, lamp-server, служба httpd2, клиент mariadb. */

window.DX_TASKS = window.DX_TASKS.filter(function (t) { return t.module !== 2; });

window.DX_TASKS.push(
  {
    module: 2, num: 0, title: 'Что на стенде задания 2 уже преднастроено', devices: ALL7, time: '10 мин',
    why: 'Задание 2 выполняется на ОТДЕЛЬНОМ стенде. По КИМ 2027 там уже настроены: адреса и шлюзы, NAT, ip-туннель, динамическая маршрутизация, учётные записи sshuser/net_admin, порты SSH, DHCP, DNS, развёрнутый и работающий контроллер домена Samba DC на BR-SRV, а у HQ-SRV — два дополнительных накопителя по 1 ГБ. Проверяют это до начала работ: если DC уже живой, разворачивать домен заново нельзя.',
    steps: [
      { dev: 'BR-SRV', text: 'Живой ли домен', cmd: 'samba-tool domain info 127.0.0.1\nsystemctl status samba --no-pager | head -6\nsamba-tool user list' },
      { dev: 'HQ-SRV', text: 'Два доп. диска по 1 ГБ', cmd: 'lsblk\nfdisk -l 2>/dev/null | grep -E "^Disk /dev"' },
      { dev: 'любой узел', text: 'Сеть, туннель, маршрутизация', cmd: 'ip -c -br a\nip route\nping -c2 {{BR_SRV.ip}}' },
      { dev: 'HQ-CLI', text: 'DHCP и DNS', cmd: 'ip -c -br a\ncat /etc/resolv.conf\nhost hq-srv.{{DOMAIN}}' },
      { dev: 'HQ-SRV', text: 'Учётки и SSH', cmd: 'id sshuser\nss -tlnp | grep {{SSH_PORT}}' }
    ],
    pitfall: 'Потеря времени и состояния — попытка «пересоздать» домен: samba-tool domain provision поверх работающего DC стирает базы (/var/lib/samba), а восстановления на площадке нет. Сначала samba-tool domain info: отвечает — только настраиваешь, молчит — разворачиваешь по варианту Б в пункте 2.1.'
  },
  {
    module: 2, num: 1, title: 'Контроллер домена Samba DC: пользователи, политика, ввод HQ-CLI в домен', devices: ['BR-SRV', 'HQ-CLI'], time: '25 мин',
    why: 'Домен au-team.irpo на BR-SRV. Нужны: 5 пользователей hquser№, группа hq, право аутентификации на HQ-CLI и sudo ровно на cat, grep, id. По КИМ 2027 DC уже развёрнут — тогда работаешь вариантом А. На чистой ОС (как в методичке 2026) — вариант Б: пакет task-samba-dc, остановка конфликтующих служб, очистка баз и интерактивное провизионирование.',
    steps: [
      {
        dev: 'BR-SRV', text: 'Вариант Б, если DC нет: снять конфликты и очистить базы',
        cmd: `apt-get update && apt-get install -y task-samba-dc
for service in smb nmb krb5kdc slapd bind; do
  systemctl disable $service 2>/dev/null; systemctl stop $service 2>/dev/null
done
rm -f /etc/samba/smb.conf
rm -rf /var/lib/samba
rm -rf /var/cache/samba
mkdir -p /var/lib/samba/sysvol`
      },
      {
        dev: 'BR-SRV', text: 'Вариант Б: интерактивное развёртывание домена',
        cmd: `samba-tool domain provision
# на вопросы жми Enter, кроме пароля администратора:
# Administrator password: {{PASS}}
# пароль должен быть не короче 7 символов и содержать минимум 3 группы символов`,
        note: 'Samba поднимает собственный DNS — в поле «DNS forwarder IP address» укажи {{EXT_DNS}}, чтобы DC разрешал внешние имена. При правильной базовой настройке (FQDN, время, resolv.conf) остальные параметры подставляются сами.'
      },
      {
        dev: 'BR-SRV', text: 'Вариант Б: krb5, автозапуск и DNS на себя',
        cmd: `cp /var/lib/samba/private/krb5.conf /etc/krb5.conf
sed -i 's/^nameserver.*/nameserver 127.0.0.1/' /etc/resolv.conf
systemctl enable --now samba
kinit administrator@{{REALM}}
klist`
      },
      {
        dev: 'BR-SRV', text: 'Политика паролей: длина 8, блокировка после 5 неудач',
        cmd: `samba-tool domain passwordsettings show
samba-tool domain passwordsettings set --min-pwd-length=8
samba-tool domain passwordsettings set --lockout-threshold=5
samba-tool domain passwordsettings set --account-lockout-duration=30
samba-tool domain passwordsettings show | grep -iE "minimum|lockout|bad"`,
        note: 'Имя параметра блокировки зависит от версии пакета: в новых --lockout-threshold, в старых --max-bad-pw-count. Посмотри `samba-tool domain passwordsettings set --help` и примени то, что есть, иначе команда упадёт с неизвестным параметром.'
      },
      {
        dev: 'BR-SRV', text: 'Пользователи hquser1..5 и группа hq',
        cmd: `for i in 1 2 3 4 5; do
  samba-tool user create hquser$i {{PASS}} --given-name="HQ User $i" --surname="User$i"
done
samba-tool group add hq
for i in 1 2 3 4 5; do samba-tool group addmembers hq hquser$i; done
samba-tool group listmembers hq`
      },
      {
        dev: 'HQ-CLI', text: 'DNS на контроллер и проверка SRV-записей',
        cmd: {
          alt: `sed -i 's/^nameserver.*/nameserver {{BR_SRV.ip}}/' /etc/resolv.conf
host -t SRV _ldap._tcp.{{DOMAIN}} {{BR_SRV.ip}}`,
          nm: `nmcli con mod "{{IF_HQCLI}}" ipv4.dns "{{BR_SRV.ip}}"
nmcli con up "{{IF_HQCLI}}"
host -t SRV _ldap._tcp.{{DOMAIN}} {{BR_SRV.ip}}`
        }
      },
      {
        dev: 'HQ-CLI', text: 'Ввод в домен',
        cmd: `apt-get install -y sssd sssd-ad adcli realmd samba-common-tools bind-utils
realm join --user=Administrator {{DOMAIN}}
systemctl enable --now sssd
id hquser1`
      },
      {
        dev: 'HQ-CLI', text: 'sudo только на cat, grep, id',
        cmd: 'visudo -f /etc/sudoers.d/hq',
        file: { path: '/etc/sudoers.d/hq', body: '%hq ALL=(ALL) NOPASSWD:/usr/bin/cat,/usr/bin/grep,/usr/bin/id' }
      },
      {
        dev: 'HQ-CLI', text: 'Разрешить вход доменной группе (если su не проходит)',
        cmd: `getent passwd hquser1
net rpc rights grant -U Administrator "{{NETBIOS}}\\\\hq" SeInteractiveLogonRight -I {{BR_SRV.ip}}
authselect select sssd with-mkhomedir --force || true`,
        note: 'Права на интерактивный вход в Samba AD по умолчанию есть у Domain Users — если вход не идёт, причина обычно в sssd (не запущен, кэш, home-каталог) или в том, что DNS клиента всё ещё смотрит на HQ-SRV.'
      }
    ],
    check: [
      { dev: 'BR-SRV', cmd: 'samba-tool domain info 127.0.0.1', expect: 'Domain: {{DOMAIN}}' },
      { dev: 'BR-SRV', cmd: 'samba-tool group listmembers hq', expect: 'hquser1..hquser5' },
      { dev: 'HQ-CLI', cmd: 'id hquser1', expect: 'uid и группы, включая hq' },
      { dev: 'HQ-CLI', cmd: 'su - hquser1 -c "sudo -n id"', expect: 'id выполнилась без пароля' },
      { dev: 'HQ-CLI', cmd: 'su - hquser1 -c "sudo -n useradd zz"', expect: 'ОТКАЗ — другой команды нет в списке' }
    ],
    report: [
      { req: 'пункт 2.1', cmd: 'samba-tool domain passwordsettings show\nsamba-tool group listmembers hq' },
      { req: 'вход с клиента', cmd: 'id hquser1\nsudo -l -U hquser1' }
    ],
    pitfall: 'Пользователей создают без --given-name/--surname, а в Таблице 3 и отчёте их ждут с атрибутами. Расхождение времени → Kerberos падает с KRB5RB. И sudo-строка «%hq ALL=(ALL) NOPASSWD: ALL» — прямое нарушение условия задания.'
  },
  {
    module: 2, num: 2, title: 'Файловое хранилище: RAID0 на md0 из двух дисков по 1 ГБ', devices: ['HQ-SRV'], time: '10 мин',
    why: 'Два неподключённых и неразмеченных диска по 1 ГБ собираются утилитой mdadm в массив уровня 0 с именем устройства md0; конфигурация массива — в /etc/mdadm.conf, файловая система ext4, автомонтирование в /raid. Уровень 0 — это объём и скорость без отказоустойчивости: выйдет один диск, данные теряются.',
    steps: [
      { dev: 'HQ-SRV', text: 'Посмотреть диски: должны быть 1 ГБ, не смонтированы, не размечены', cmd: 'lsblk\nblkid' },
      {
        dev: 'HQ-SRV', text: 'Собрать массив',
        cmd: `apt-get install -y mdadm
mdadm --create --verbose /dev/md0 -l 0 -n 2 /dev/sdb /dev/sdc
mdadm --detail --scan --verbose | tee -a /etc/mdadm.conf`,
        note: '-l 0 — уровень, -n 2 — число дисков. Имена /dev/sdb /dev/sdc берутся из lsblk: на virtio-дисках это будут /dev/vdb и /dev/vdc — подставь свои.'
      },
      {
        dev: 'HQ-SRV', text: 'Файловая система и автомонтирование',
        cmd: `mkfs.ext4 /dev/md0
mkdir /raid
vim /etc/fstab`,
        file: { path: '/etc/fstab (строка в конец)', body: '/dev/md0 /raid ext4 defaults 0 0' }
      },
      { dev: 'HQ-SRV', text: 'Применить монтирование', cmd: 'mount -av\ndf -h /raid' }
    ],
    check: [
      { dev: 'HQ-SRV', cmd: 'cat /proc/mdstat', expect: 'md0 : active raid0 sdb[0] sdc[1]' },
      { dev: 'HQ-SRV', cmd: 'lsblk; blkid | grep md0', expect: 'у md0 тип ext4' },
      { dev: 'HQ-SRV', cmd: 'df -h /raid', expect: 'смонтировано, объём ≈ 2 ГБ' }
    ],
    report: [{ req: 'пункт 2.2', cmd: 'cat /proc/mdstat\ncat /etc/mdadm.conf\ndf -h /raid' }],
    pitfall: 'Форматируют /dev/sdb вместо /dev/md0. Устройства в mdadm.conf записывают без --verbose и теряют ARRAY_LINE — после reboot массив собирается как md127 и /raid не монтируется. Формулировка задания 2027 говорит «создайте раздел, отформатируйте раздел» — если эксперт настаивает, поверх md0 делают раздел (fdisk/nvd) и форматируют /dev/md0p1.'
  },
  {
    module: 2, num: 3, title: 'NFS на HQ-SRV и монтирование на HQ-CLI', devices: ['HQ-SRV', 'HQ-CLI'], time: '14 мин',
    why: 'Общий ресурс /raid/nfs с rw ИСКЛЮЧИТЕЛЬНО для сети в сторону HQ-CLI. На клиенте требуется автомонтирование в /mnt/nfs: формально это autofs, но методичка показывает и простой путь через fstab с _netdev — ниже оба, выбери тот, что примет эксперт на твоей площадке.',
    steps: [
      {
        dev: 'HQ-SRV', text: 'Пакеты и ресурс',
        cmd: `apt-get install -y nfs-server nfs-utils
mkdir /raid/nfs
chmod 777 /raid/nfs
vim /etc/exports`,
        file: {
          path: '/etc/exports',
          body: '/raid/nfs  {{HQ_RTR_V200.net}}/{{HQ_RTR_V200.pfx}}(rw,sync,no_subtree_check,no_root_squash)'
        }
      },
      { dev: 'HQ-SRV', text: 'Запуск сервера', cmd: 'exportfs -arv\nsystemctl enable --now nfs-server\nshowmount -e localhost' },
      { dev: 'HQ-CLI', text: 'Пакеты на клиенте', cmd: 'apt-get install -y nfs-utils nfs-clients\nmkdir /mnt/nfs\nchmod -R 777 /mnt/nfs' },
      {
        dev: 'HQ-CLI', text: 'Вариант А — автомонтирование через autofs (формулировка «автомонтирование»)',
        cmd: `apt-get install -y autofs
vim /etc/auto.master`,
        file: { path: '/etc/auto.master (строка в конец)', body: '/mnt/nfs  /etc/auto.nfs  --timeout=60' }
      },
      {
        dev: 'HQ-CLI', text: 'Вариант А — карта',
        cmd: 'vim /etc/auto.nfs',
        file: { path: '/etc/auto.nfs', body: 'shared   -fstype=nfs4,rw   {{HQ_SRV.ip}}:/raid/nfs' }
      },
      { dev: 'HQ-CLI', text: 'Вариант А — запуск', cmd: 'systemctl enable --now autofs\nls /mnt/nfs/shared\ndf -h | grep nfs' },
      {
        dev: 'HQ-CLI', text: 'Вариант Б — как в методичке: строка в fstab',
        cmd: `vim /etc/fstab`,
        file: { path: '/etc/fstab (строка в конец)', body: '{{HQ_SRV.ip}}:/raid/nfs /mnt/nfs nfs defaults,_netdev 0 0' }
      },
      { dev: 'HQ-CLI', text: 'Вариант Б — применить', cmd: 'mount -av\ndf -h | grep nfs' }
    ],
    check: [
      { dev: 'HQ-SRV', cmd: 'exportfs -v', expect: '/raid/nfs с {{HQ_RTR_V200.net}}/{{HQ_RTR_V200.pfx}} и rw' },
      { dev: 'HQ-CLI', cmd: 'touch /mnt/nfs/shared/proba', expect: 'файл создан' },
      { dev: 'HQ-SRV', cmd: 'ls /raid/nfs', expect: 'proba виден на сервере' }
    ],
    report: [{ req: 'пункт 2.3 — основные параметры сервера', cmd: 'exportfs -v\nshowmount -e localhost' }, { req: 'клиент', cmd: 'df -h | grep nfs' }],
    pitfall: 'Экспорт для сети 192.168.200.0/24 «как в примере» вместо своей /28 — доступ получают чужие адреса, и это нарушение условия. На клиенте монтируют без _netdev — при недоступном сервере загрузка висит. И nfs-server не стартовал из-за занятого portmapper, если до этого стоял samba-internal DNS на 111.'
  },
  {
    module: 2, num: 4, title: 'Служба времени chrony: ISP сервером, четыре клиента', devices: ['ISP', 'HQ-SRV', 'HQ-CLI', 'BR-RTR', 'BR-SRV'], time: '12 мин',
    why: 'Сервер времени — ISP: вышестоящий NTP на выбор участника, стратум сервера 5. Клиенты ровно четыре: HQ-SRV, HQ-CLI, BR-RTR, BR-SRV. HQ-RTR и BR-FW в списке нет — настраивать их не нужно.',
    steps: [
      {
        dev: 'ISP', text: 'Конфиг сервера',
        cmd: 'apt-get install -y chrony\nvim /etc/chrony.conf',
        file: {
          path: '/etc/chrony.conf (ISP)',
          body: 'pool {{NTP_POOL}} iburst\nlocal stratum 5\nallow all'
        }
      },
      { dev: 'ISP', text: 'Перезапуск и разрешение NTP', cmd: 'systemctl restart chronyd\nsystemctl enable chronyd\niptables -A INPUT -p udp --dport 123 -j ACCEPT\nservice iptables save' },
      {
        dev: 'HQ-SRV', text: 'Клиент: источник — интерфейс ISP со стороны HQ',
        cmd: `apt-get install -y chrony
echo "server {{ISP_HQ.ip}} iburst" >> /etc/chrony.conf
systemctl restart chronyd
systemctl enable chronyd`
      },
      {
        dev: 'HQ-CLI', text: 'Клиент',
        cmd: `apt-get install -y chrony
echo "server {{ISP_HQ.ip}} iburst" >> /etc/chrony.conf
systemctl restart chronyd`
      },
      {
        dev: 'BR-RTR', text: 'Клиент: интерфейс ISP со стороны BR',
        cmd: `apt-get install -y chrony
echo "server {{ISP_BR.ip}} iburst" >> /etc/chrony.conf
systemctl restart chronyd`
      },
      {
        dev: 'BR-SRV', text: 'Клиент: путь к ISP через экран',
        cmd: `apt-get install -y chrony
echo "server {{ISP_BR.ip}} iburst" >> /etc/chrony.conf
systemctl restart chronyd`,
        note: 'BR-SRV идёт к ISP через BR-FW и BR-RTR. Если источник не появляется, а маршрутизация есть — смотри, не отсекает ли BR-FW UDP 123, и есть ли на ISP allow для сети BR.'
      }
    ],
    check: [
      { dev: 'ISP', cmd: 'chronyc tracking', expect: 'Stratum: 5 (или меньше, если внешний источник живой)' },
      { dev: 'HQ-SRV', cmd: 'chronyc sources -v', expect: 'у источника знак *' },
      { dev: 'BR-SRV', cmd: 'chronyc sources -v', expect: 'синхронизация есть и из-за экрана' },
      { dev: 'любой узел', cmd: 'date', expect: 'одинаковое время' }
    ],
    report: [{ req: 'пункт 2.4', cmd: 'chronyc sources -v\nchronyc tracking' }],
    pitfall: 'Без `local stratum 5` ISP без внешнего NTP клиентам не отвечает. systemd-timesyncd не отключён — два демона делят порт. И на EcoRouter клиентах команда другая (`ntp server <шлюз>` в conf t + write memory) — здесь ведём Linux.'
  },
  {
    module: 2, num: 5, title: 'Ansible на BR-SRV: инвентарь из четырёх машин и pong', devices: ['BR-SRV'], time: '15 мин',
    why: 'Файл инвентаря должен включать HQ-SRV, HQ-CLI, HQ-RTR и BR-RTR; рабочий каталог — /etc/ansible; все машины отвечают pong без предупреждений и ошибок. «Без предупреждений» означает выключенную проверку ключа и заранее разосланный ключ либо sshpass.',
    steps: [
      {
        dev: 'BR-SRV', text: 'Пакеты',
        cmd: 'apt-get update && apt-get install -y ansible sshpass\nmkdir -p /etc/ansible/PC-INFO\nansible --version | head -3'
      },
      {
        dev: 'BR-SRV', text: 'ansible.cfg',
        cmd: 'vim /etc/ansible/ansible.cfg',
        file: {
          path: '/etc/ansible/ansible.cfg',
          body: '[defaults]\ninventory      = /etc/ansible/hosts\nhost_key_checking = False\nremote_user    = sshuser\nprivate_key_file = /root/.ssh/id_rsa'
        }
      },
      {
        dev: 'BR-SRV', text: 'Инвентарь: четыре узла',
        cmd: 'vim /etc/ansible/hosts',
        file: {
          path: '/etc/ansible/hosts',
          body: '[all]\nhq-srv.{{DOMAIN}}  ansible_user=sshuser   ansible_port={{SSH_PORT}}\nhq-cli.{{DOMAIN}}  ansible_user=sshuser   ansible_port={{SSH_PORT}}\nhq-rtr.{{DOMAIN}}  ansible_user=net_admin ansible_port=22\nbr-rtr.{{DOMAIN}}  ansible_user=net_admin ansible_port=22'
        }
      },
      {
        dev: 'BR-SRV', text: 'Ключ и рассылка',
        cmd: `ssh-keygen -t rsa -b 4096 -N "" -f /root/.ssh/id_rsa
ssh-copy-id -p {{SSH_PORT}} sshuser@{{HQ_SRV.ip}}
ssh-copy-id -p {{SSH_PORT}} sshuser@{{HQ_CLI.ip}}
ssh-copy-id net_admin@{{HQ_RTR_WAN.ip}}
ssh-copy-id net_admin@{{BR_RTR_WAN.ip}}`,
        note: 'Вместо ключей методичка допускает sshpass: в инвентаре добавить ansible_password={{PASS}}. Это быстрее, но пароль светится в hosts — эксперт может обратить внимание. Если роутеры будут на EcoRouter, нужны ещё: ansible-galaxy collection install ansible.netcommon cisco.ios, apt-get install -y python3-module-pip, pip3 install ansible-pylibssh и `(config)# security none` на самом роутере.'
      },
      { dev: 'BR-SRV', text: 'Проверка', cmd: 'cd /etc/ansible\nansible all -m ping' }
    ],
    check: [
      { dev: 'BR-SRV', cmd: 'ansible all -m ping | grep -c pong', expect: '4' },
      { dev: 'BR-SRV', cmd: 'ansible all -m command -a "hostname -f" -o', expect: 'имена четырёх машин, без yellow WARNING' }
    ],
    report: [{ req: 'пункт 2.5', cmd: 'ansible all -m ping\ncat /etc/ansible/hosts' }],
    pitfall: 'BR-SRV в инвентарь не входит — по заданию только четыре перечисленные машины. Жёлтое предупреждение про unknown host = не отключён host_key_checking. И на HQ-CLI sshuser без sudo — ping проходит, а facts потом падают.'
  },
  {
    module: 2, num: 6, title: 'Веб-приложение testapp в Docker на BR-SRV', devices: ['BR-SRV'], time: '18 мин',
    why: 'Стек из двух контейнеров — приложение и база. В ALT ставят docker-engine и docker-compose-v2 (не docker-ce), ISO монтируют в /mnt, образы импортируют из /mnt/docker, параметры берут из readme.txt рядом с ними. Требование: приложение доступно снаружи на 8080 и поднимается само после перезапуска узла или контейнеров.',
    steps: [
      {
        dev: 'BR-SRV', text: 'Пакеты и служба',
        cmd: `apt-get install -y docker-engine docker-compose-v2
systemctl enable --now docker.service
docker version | head -8`
      },
      {
        dev: 'BR-SRV', text: 'Смонтировать Additional.iso и импортировать образы',
        cmd: `mount /dev/sr0 /mnt/
ls /mnt/docker/
cat /mnt/docker/readme.txt
docker load < /mnt/docker/site_latest.tar
docker load < /mnt/docker/mariadb_latest.tar
docker images`
      },
      {
        dev: 'BR-SRV', text: 'compose.yaml с параметрами из readme.txt',
        cmd: `mkdir -p /opt/docker && cd /opt/docker
cp /mnt/docker/compose.yaml . 2>/dev/null || vim compose.yaml`,
        file: {
          path: '/opt/docker/compose.yaml',
          body: `services:
  tespapp:
    image: site_latest
    container_name: tespapp
    restart: always
    ports:
      - "8080:8080"
    environment:
      DB_HOST: db
      DB_PORT: "3306"
      DB_NAME: appdb_maria
      DB_USER: webapp
      DB_PASSWORD: {{PASS}}
    depends_on:
      - db
  db:
    image: mariadb_latest
    container_name: db
    restart: always
    environment:
      MYSQL_ROOT_PASSWORD: {{PASS}}
      MYSQL_DATABASE: appdb_maria
      MYSQL_USER: webapp
      MYSQL_PASSWORD: {{PASS}}`
        },
        note: 'Имена контейнеров и переменные — как в readme.txt и в формулировке: БД mariadb, пользователь и пароль из перечня переменных, имя БД appdb_maria, порт приложения 8080. В методичке основной контейнер называется tespapp (такая опечатка в КИМе) — оставь ровно так, как требует предоставленный compose.yaml/readme, не «исправляй».'
      },
      { dev: 'BR-SRV', text: 'Запуск стека', cmd: 'cd /opt/docker\ndocker compose up -d\ndocker compose ps' }
    ],
    check: [
      { dev: 'BR-SRV', cmd: 'docker compose ps', expect: 'оба контейнера Up, restart always' },
      { dev: 'BR-SRV', cmd: 'curl -sI http://localhost:8080 | head -3', expect: 'HTTP 200' },
      { dev: 'BR-SRV', cmd: 'reboot', expect: 'после перезагрузки приложение снова отвечает на 8080 — это отдельный критерий' },
      { dev: 'HQ-CLI', cmd: 'curl -sI http://{{BR_SRV.ip}}:8080 | head -3', expect: 'доступ с других узлов' }
    ],
    report: [{ req: 'пункт 2.6', cmd: 'docker images\ndocker compose ps\ncurl -sI http://localhost:8080' }],
    pitfall: 'docker-ce/docker-compose из чужих репозиториев в ALT не ставятся — нужен docker-engine + docker-compose-v2. Публикация на 127.0.0.1:8080 вместо 0.0.0.0 — снаружи порт не отвечает. Нет restart: always — требование «работоспособно после перезапуска узла» не выполнено.'
  },
  {
    module: 2, num: 7, title: 'Веб-приложение на HQ-SRV: Apache + MariaDB + дамп webdb', devices: ['HQ-SRV'], time: '18 мин',
    why: 'В ALT весь стек одной кнопкой — пакет lamp-server (Apache + PHP + MariaDB). Служба веб-сервера в ALT называется httpd2, а не httpd, и клиент базы — mariadb, а не mysql. Дамп иногда приходит в UTF-16 — тогда его сначала конвертят iconv.',
    steps: [
      {
        dev: 'HQ-SRV', text: 'Установить стек',
        cmd: `apt-get install -y lamp-server
systemctl enable --now mariadb
systemctl enable --now httpd22`
      },
      {
        dev: 'HQ-SRV', text: 'Файлы приложения в каталог веб-сервера',
        cmd: `mount /dev/sr0 /mnt/
ls /mnt/web/
cp /mnt/web/index.php /var/www/html/
cp /mnt/web/logo.png /var/www/html/ 2>/dev/null
cp -r /mnt/web/images /var/www/html/ 2>/dev/null
ls -l /var/www/html/`
      },
      {
        dev: 'HQ-SRV', text: 'База webdb и пользователь web',
        cmd: `mariadb -u root << 'SQLEOF'
CREATE DATABASE webdb;
CREATE USER 'web'@'localhost' IDENTIFIED BY '{{PASS}}';
GRANT ALL PRIVILEGES ON webdb.* TO 'web'@'localhost' WITH GRANT OPTION;
FLUSH PRIVILEGES;
EXIT
SQLEOF`
      },
      {
        dev: 'HQ-SRV', text: 'Импорт дампа',
        cmd: `cd /root
cp /mnt/web/dump.sql ./
mariadb -u web -p{{PASS}} -D webdb < dump.sql
mariadb -u web -p{{PASS}} -D webdb -e "SHOW TABLES;"`,
        note: 'Если dump.sql в кодировке UTF-16 (проверяется командой file dump.sql), импорт упадёт. Тогда: iconv -f UTF-16LE -t UTF-8 dump.sql -o dump_new.sql и импортировать dump_new.sql той же командой.'
      },
      {
        dev: 'HQ-SRV', text: 'Учётные данные подключения в index.php',
        cmd: `grep -n -iE "host|user|pass|db|database" /var/www/html/index.php | head -20
vim /var/www/html/index.php
systemctl restart httpd22`
      }
    ],
    check: [
      { dev: 'HQ-SRV', cmd: 'curl -s http://localhost/ | head -20', expect: 'страница приложения, без ошибки подключения к БД' },
      { dev: 'HQ-SRV', cmd: 'curl -sI http://localhost/logo.png | head -3', expect: '200, image/png' },
      { dev: 'HQ-SRV', cmd: 'mariadb -u web -p{{PASS}} -D webdb -e "SELECT COUNT(*) FROM <таблица>;"', expect: 'данные из дампа на месте' }
    ],
    report: [{ req: 'пункт 2.7 — основные параметры', cmd: 'curl -s http://localhost/ | head -20\nmariadb -u web -p{{PASS}} -D webdb -e "SHOW TABLES;"' }],
    pitfall: 'Команда mysql и служба httpd в ALT не находятся — это ошибка «не работает» по умолчанию: нужен mariadb и httpd2. Дамп импортируют в базу с другим именем или под root без пользователя web — приложение не подключается. И копруют только index.php, забывая директорию images: картинки тогда 404.'
  },
  {
    module: 2, num: 8, title: 'Статическая трансляция портов на HQ-RTR и BR-RTR', devices: RTRS, time: '10 мин',
    why: 'Четыре проброса: 8080 → веб-приложение на HQ-SRV (на HQ-RTR), 8080 → testapp на BR-SRV (на BR-RTR), и порт {{SSH_PORT}} → {{SSH_PORT}} на оба сервера для внешнего SSH. На Linux это DNAT в цепочке PREROUTING плюс разрешение в FORWARD.',
    steps: [
      {
        dev: 'HQ-RTR', text: '8080 → HQ-SRV:80 и {{SSH_PORT}} → HQ-SRV',
        cmd: `iptables -t nat -A PREROUTING -i {{IF_HQRTR_WAN}} -p tcp --dport 8080 -j DNAT --to-destination {{HQ_SRV.ip}}:80
iptables -A FORWARD -d {{HQ_SRV.ip}} -p tcp --dport 80 -j ACCEPT
iptables -t nat -A PREROUTING -i {{IF_HQRTR_WAN}} -p tcp --dport {{SSH_PORT}} -j DNAT --to-destination {{HQ_SRV.ip}}:{{SSH_PORT}}
iptables -A FORWARD -d {{HQ_SRV.ip}} -p tcp --dport {{SSH_PORT}} -j ACCEPT
service iptables save`,
        note: 'Веб-приложение на HQ-SRV слушает 80, снаружи его просят на 8080 — отсюда разные порты в DNAT (в методе EcoRouter это одна строка: ip nat source static tcp {{HQ_SRV.ip}} 80 {{HQ_RTR_WAN.ip}} 8080). Если приложение поднято на 8080 — ставь :8080.'
      },
      {
        dev: 'BR-RTR', text: '8080 → BR-SRV и {{SSH_PORT}} → BR-SRV',
        cmd: `iptables -t nat -A PREROUTING -i {{IF_BRRTR_WAN}} -p tcp --dport 8080 -j DNAT --to-destination {{BR_SRV.ip}}:8080
iptables -A FORWARD -d {{BR_SRV.ip}} -p tcp --dport 8080 -j ACCEPT
iptables -t nat -A PREROUTING -i {{IF_BRRTR_WAN}} -p tcp --dport {{SSH_PORT}} -j DNAT --to-destination {{BR_SRV.ip}}:{{SSH_PORT}}
iptables -A FORWARD -d {{BR_SRV.ip}} -p tcp --dport {{SSH_PORT}} -j ACCEPT
service iptables save`,
        note: 'Путь к BR-SRV идёт через BR-FW: на экране должно быть разрешено пересылание на {{BR_SRV.ip}}, иначе DNAT отработает, а пакет не дойдёт.'
      }
    ],
    check: [
      { dev: 'HQ-RTR', cmd: 'iptables -t nat -L PREROUTING -n -v', expect: 'два правила DNAT' },
      { dev: 'ISP', cmd: 'curl -sI http://{{HQ_RTR_WAN.ip}}:8080 | head -3', expect: 'ответ от приложения HQ-SRV' },
      { dev: 'ISP', cmd: 'curl -sI http://{{BR_RTR_WAN.ip}}:8080 | head -3', expect: 'ответ от testapp' },
      { dev: 'ISP', cmd: 'ssh -p {{SSH_PORT}} sshuser@{{HQ_RTR_WAN.ip}}', expect: 'SSH через проброс' }
    ],
    report: [{ req: 'пункт 2.8', cmd: 'iptables -t nat -L PREROUTING -n -v\niptables -S FORWARD | head -20' }],
    pitfall: 'Только DNAT без FORWARD — соединение висит. Проброс на -o вместо -i. Не сделали service iptables save — после перезагрузки пробросов нет, а проверка «доступно извне» как раз после ребута и делается.'
  },
  {
    module: 2, num: 9, title: 'Яндекс Браузер на HQ-CLI', devices: ['HQ-CLI'], time: '5 мин',
    why: 'Отдельный проверяемый пункт: установить удобным способом и отметить в отчёте. Нужен для дальнейших проверок сайта и сертификатов.',
    steps: [
      {
        dev: 'HQ-CLI', text: 'Установка из репозитория',
        cmd: `apt-get install -y yandex-browser-stable
rpm -q yandex-browser-stable`
      },
      {
        dev: 'HQ-CLI', text: 'Если пакета нет — через Центр приложений или rpm',
        cmd: `cd /tmp
curl -LO "https://repo.yandex.ru/yandex-browser/rpm/stable/x86_64/yandex-browser-current.stable.x86_64.rpm"
apt-get install -y ./yandex-browser-current.stable.x86_64.rpm || rpm -ivh yandex-browser-current.stable.x86_64.rpm`,
        note: 'Второй «удобный способ» из методички — Центр приложений (графически). На экзамене быстрее apt, но если репозиторий недоступен, Центр приложений с заранее скачанным пакетом спасает.'
      }
    ],
    check: [
      { dev: 'HQ-CLI', cmd: 'rpm -q yandex-browser-stable', expect: 'имя и версия' },
      { dev: 'HQ-CLI', cmd: 'rpm -qa | grep yandex', expect: 'пакет в списке — это и есть запись в отчёт' }
    ],
    report: [{ req: 'пункт 2.9 — установка браузера', cmd: 'rpm -qa | grep yandex' }],
    pitfall: 'rpm -ivh без зависимостей ставится, но не запускается — apt-get install ./файл.rpm решает зависимости сам. Скриншот для отчёта делают именно с rpm -qa, если на ВМ нет графики.'
  }
);


/* ==================== ЗАДАНИЕ 3 ==================== */

window.DX_TASKS.push(
  {
    module: 3, num: 1, title: 'Импорт пользователей в домен скриптом import.sh', devices: ['BR-SRV', 'HQ-CLI'], time: '12 мин',
    why: 'Пользователей не создают вручную: в корне Additional.iso лежат скрипт import.sh и файл users.csv; скрипт должен импортировать пользователей со своими паролями и атрибутами. Отдельно проверяется, что импортированный пользователь может войти на HQ-CLI.',
    steps: [
      {
        dev: 'BR-SRV', text: 'Смонтировать ISO и посмотреть содержимое',
        cmd: `mkdir -p /media/cdrom
mount /dev/sr0 /media/cdrom
ls -l /media/cdrom/
head -5 /media/cdrom/users.csv
cat /media/cdrom/import.sh`
      },
      {
        dev: 'BR-SRV', text: 'Запустить импорт',
        cmd: `cp /media/cdrom/import.sh /media/cdrom/users.csv /root/
cd /root
chmod +x import.sh
./import.sh
echo "exit=$?"`
      },
      {
        dev: 'BR-SRV', text: 'Если падает — чинить окружение, а не переписывать скрипт',
        cmd: `bash -x ./import.sh 2>&1 | head -30
file users.csv
sed -i 's/\\r$//' users.csv
sed -i 's/\\r$//' import.sh
./import.sh`,
        note: 'Частые причины: CRLF в csv и в скрипте, относительный путь к users.csv, остановленная служба samba. Сначала bash -x — он покажет строку, на которой всё падает.'
      },
      { dev: 'HQ-CLI', text: 'Проверить вход импортированного пользователя', cmd: 'id <логин_из_users.csv>\nsu - <логин_из_users.csv> -c "id"' }
    ],
    check: [
      { dev: 'BR-SRV', cmd: 'samba-tool user list | wc -l', expect: 'больше на число строк в users.csv' },
      { dev: 'BR-SRV', cmd: 'samba-tool user show <логин> | head -15', expect: 'атрибуты перенеслись из csv' },
      { dev: 'HQ-CLI', cmd: 'getent passwd <логин>', expect: 'SSSD видит пользователя' }
    ],
    report: [{ req: 'пункт 3.1', cmd: 'samba-tool user list\nwc -l users.csv' }],
    pitfall: 'Пароли из csv короче 8 символов не проходят политику из пункта 2.1: импорт падает на части пользователей, а скрипт возвращает 0. Сравнивай число учётных записей до и после.'
  },
  {
    module: 3, num: 2, title: 'Обратный прокси-сервер на ISP: web. и docker.', devices: ['ISP'], time: '15 мин',
    why: 'По доменным именам клиент должен попадать на нужные приложения: web.au-team.irpo → веб-приложение на HQ-SRV, docker.au-team.irpo → testapp в Docker на BR-SRV. Адреса этих имён по Таблице 3 — интерфейсы самого ISP ({{ISP_BR.ip}} и {{ISP_HQ.ip}}), значит nginx слушает на ISP и раздаёт по server_name.',
    steps: [
      { dev: 'ISP', text: 'Установить nginx', cmd: 'apt-get install -y nginx\nsystemctl enable nginx' },
      {
        dev: 'ISP', text: 'Виртуальные хосты',
        cmd: 'vim /etc/nginx/sites-available.d/default.conf',
        file: {
          path: '/etc/nginx/sites-available.d/default.conf',
          body: `server {
    listen 80;
    server_name web.{{DOMAIN}};
    location / {
        proxy_pass http://{{HQ_RTR_WAN.ip}}:8080;
        proxy_http_version 1.1;
        proxy_set_header Host \$host;
        proxy_set_header X-Real-IP \$remote_addr;
        proxy_set_header X-Forwarded-For \$proxy_add_x_forwarded_for;
    }
}
server {
    listen 80;
    server_name docker.{{DOMAIN}};
    location / {
        proxy_pass http://{{BR_RTR_WAN.ip}}:8080;
        proxy_http_version 1.1;
        proxy_set_header Host \$host;
        proxy_set_header X-Real-IP \$remote_addr;
        proxy_set_header X-Forwarded-For \$proxy_add_x_forwarded_for;
    }
}`
        },
        note: 'proxy_pass на адреса роутеров, потому что снаружи до приложений ведут пробросы из пункта 2.8: 8080 на HQ-RTR → HQ-SRV:80, 8080 на BR-RTR → BR-SRV:8080. Если задание требует обращаться напрямую к серверам — подставь {{HQ_SRV.ip}}:80 и {{BR_SRV.ip}}:8080 и проверь путь через экран.'
      },
      {
        dev: 'ISP', text: 'Включить конфиг символической ссылкой',
        cmd: `ln -s /etc/nginx/sites-available.d/default.conf /etc/nginx/sites-enabled.d/
nginx -t`
      },
      { dev: 'ISP', text: 'Запустить и проверить', cmd: 'systemctl enable --now nginx\nsystemctl restart nginx\nss -tlnp | grep :80' },
      {
        dev: 'HQ-CLI', text: 'Если DNS клиента — контроллер домена: записей web и docker в AD нет',
        cmd: 'vim /etc/hosts',
        file: {
          path: '/etc/hosts (строки в конец)',
          body: '{{ISP_BR.ip}}  web.{{DOMAIN}}\n{{ISP_HQ.ip}}  docker.{{DOMAIN}}'
        },
        note: 'Это прямо описано в методичке: после ввода в домен DNS-сервером клиента стал BR-SRV, а там нет A-записей web. и docker., поэтому без строк в /etc/hosts браузер на клиенте не найдёт сайт, хотя прокси на ISP настроен верно.'
      }
    ],
    check: [
      { dev: 'HQ-CLI', cmd: 'curl -sI http://web.{{DOMAIN}}/ | head -3', expect: 'HTTP от приложения HQ-SRV' },
      { dev: 'HQ-CLI', cmd: 'curl -sI http://docker.{{DOMAIN}}/ | head -3', expect: 'HTTP от testapp' },
      { dev: 'ISP', cmd: 'tail -20 /var/log/nginx/error.log', expect: 'нет 502 / upstream refused' }
    ],
    report: [{ req: 'пункт 3.2', cmd: 'nginx -t\ncurl -sI http://web.{{DOMAIN}}/\ncurl -sI http://docker.{{DOMAIN}}/' }],
    pitfall: 'На ISP нет своего DNS — в proxy_pass пиши IP, иначе 502. 502 чаще всего означает не прокси, а забытый проброс 2.8 или DROP на BR-FW.'
  },
  {
    module: 3, num: 3, title: 'Web-based аутентификация на ISP для web.au-team.irpo', devices: ['ISP'], time: '8 мин',
    why: 'При обращении к web.au-team.irpo клиент должен получить запрос учётных данных: логин WEB, пароль из условия; после успешного входа открывается сайт. К docker.au-team.irpo требование аутентификации не ставится.',
    steps: [
      {
        dev: 'ISP', text: 'Файл паролей',
        cmd: `apt-get install -y apache2-utils
htpasswd -c /etc/nginx/.htpasswd WEB
# ввести пароль {{PASS}}
# неинтерактивно:
apt-get install -y openssl
echo "WEB:$(openssl passwd -apr1 '{{PASS}}')" > /etc/nginx/.htpasswd
cat /etc/nginx/.htpasswd`
      },
      {
        dev: 'ISP', text: 'Включить auth в сервере web',
        cmd: 'vim /etc/nginx/sites-available.d/default.conf',
        file: {
          path: 'в server-блок web.{{DOMAIN}}',
          body: 'auth_basic "Access restricted";\nauth_basic_user_file /etc/nginx/.htpasswd;'
        }
      },
      { dev: 'ISP', text: 'Применить', cmd: 'nginx -t && systemctl restart nginx' }
    ],
    check: [
      { dev: 'HQ-CLI', cmd: 'curl -sI http://web.{{DOMAIN}}/ | head -1', expect: 'HTTP/1.1 401 Unauthorized' },
      { dev: 'HQ-CLI', cmd: 'curl -s -u WEB:{{PASS}} -o /dev/null -w "%{http_code}\\n" http://web.{{DOMAIN}}/', expect: '200' },
      { dev: 'HQ-CLI', cmd: 'curl -sI http://docker.{{DOMAIN}}/ | head -1', expect: '200 без аутентификации' }
    ],
    report: [{ req: 'пункт 3.3', cmd: 'curl -sI http://web.{{DOMAIN}}/\ncurl -su WEB:{{PASS}} -sI http://web.{{DOMAIN}}/ | head -1' }],
    pitfall: 'htpasswd без -c при первом создании даёт пустой файл, а с -c при добавлении второго пользователя затирает первого. auth_basic ставят на уровень server, а не location — иначе проверка корня не срабатывает.'
  },
  {
    module: 3, num: 4, title: 'Центр сертификации на HQ-SRV: ГОСТ-сертификаты на 30 дней и https', devices: ['HQ-SRV', 'HQ-CLI', 'ISP'], time: '25 мин',
    why: 'ЦС разворачивают на HQ-SRV, рекомендуются отечественные алгоритмы (ГОСТ Р 34.10-2012 / Р 34.11-2012), срок действия сертификатов — 30 дней, сертификат ЦС должен быть доверенным на HQ-CLI, затем выдают сертификаты веб-серверам и перенастраивают реверсивный прокси на https. Финальное требование — браузер на https://web.au-team.irpo и https://docker.au-team.irpo без предупреждений.',
    steps: [
      {
        dev: 'HQ-SRV', text: 'Определиться, чем работаете: готовый ЦС с ISO, КриптоПро или OpenSSL+ГОСТ',
        cmd: `apt-cache search gost
apt-cache search crypto-pro
ls /media/cdrom/ 2>/dev/null
openssl version
openssl engine -t -c gost 2>/dev/null || echo "gost engine не виден"`,
        note: 'КИМ говорит «рекомендуется», поэтому конкретный инструмент задаёт площадка. Если дали КриптоПро или готовый ЦС из Additional.iso — работай им: последовательность та же (свой ЦС → корневой сертификат → выдача серверных на 30 дней → доверие на клиенте → https).'
      },
      {
        dev: 'HQ-SRV', text: 'Вариант OpenSSL+ГОСТ: корневой сертификат ЦС на 30 дней',
        cmd: `apt-get install -y openssl-gost engine-gost 2>/dev/null || apt-get install -y libgost-openssl
mkdir -p /etc/pki/ca && cd /etc/pki/ca
openssl req -x509 -newkey rsa:2048 -nodes -keyout ca.key -out ca.crt -days 30 \\
  -subj "/C=RU/O=au-team/CN=au-team Root CA" -md_gost12_256
openssl x509 -in ca.crt -noout -subject -dates`,
        note: 'Набор флагов ГОСТ-подписи зависит от версии OpenSSL и способа подключения модуля (engine или provider). Если модуля нет — ставь обычный RSA и честно скажи эксперту, чем именно работаешь: срок 30 дней и доверие проверяются в любом случае.'
      },
      {
        dev: 'HQ-SRV', text: 'Сертификат для веб-сервера HQ-SRV',
        cmd: `cd /etc/pki/ca
openssl req -newkey rsa:2048 -nodes -keyout hq-srv.key -out hq-srv.csr \\
  -subj "/C=RU/O=au-team/CN=web.{{DOMAIN}}"
openssl x509 -req -in hq-srv.csr -CA ca.crt -CAkey ca.key -CAcreateserial -days 30 -out hq-srv.crt
openssl x509 -in hq-srv.crt -noout -dates -subject`
      },
      {
        dev: 'HQ-SRV', text: 'Включить https на Apache',
        cmd: `mkdir -p /etc/httpd/ssl
cp /etc/pki/ca/hq-srv.crt /etc/pki/ca/hq-srv.key /etc/httpd/ssl/
chmod 600 /etc/httpd/ssl/hq-srv.key
vim /etc/httpd/conf.d/ssl.conf
systemctl restart httpd2
ss -tlnp | grep :443`,
        file: {
          path: '/etc/httpd/conf.d/ssl.conf',
          body: '<VirtualHost *:443>\n    DocumentRoot /var/www/html\n    ServerName web.{{DOMAIN}}\n    SSLEngine on\n    SSLCertificateFile /etc/httpd/ssl/hq-srv.crt\n    SSLCertificateKeyFile /etc/httpd/ssl/hq-srv.key\n</VirtualHost>'
        }
      },
      {
        dev: 'BR-SRV', text: 'Сертификат для docker-приложения',
        cmd: `cd /etc/pki/ca
openssl req -newkey rsa:2048 -nodes -keyout docker.key -out docker.csr -subj "/C=RU/O=au-team/CN=docker.{{DOMAIN}}"
openssl x509 -req -in docker.csr -CA ca.crt -CAkey ca.key -CAcreateserial -days 30 -out docker.crt
openssl x509 -in docker.crt -noout -dates`,
        note: 'Если ЦС центральный и сертификат получают через его интерфейс/CSR — делай по инструкции ЦС. Ключевое: CN должен ровно совпадать с именем, по которому заходят в браузер.'
      },
      {
        dev: 'HQ-CLI', text: 'Добавить сертификат ЦС в доверенные',
        cmd: `scp {{HQ_SRV.ip}}:/etc/pki/ca/ca.crt /etc/pki/ca-trust/source/anchors/
update-ca-trust
# в ALT встречается другой путь:
cp ca.crt /usr/share/ca-certificates/au-team-ca.crt && update-ca-certificates
curl -sI https://web.{{DOMAIN}}/ | head -3`,
        note: 'Проверка «без предупреждений» делается браузером, а не curl: в Яндекс Браузере замок закрыт, в свойствах сертификата цепочка доходит до au-team Root CA. Предупреждение остаётся, если CN не совпал или ЦС добавили в доверие уже после открытия сайта.'
      },
      {
        dev: 'ISP', text: 'Перенастроить реверсивный прокси на https',
        cmd: 'vim /etc/nginx/sites-available.d/default.conf',
        file: {
          path: '/etc/nginx/sites-available.d/default.conf (после перехода на https)',
          body: `server {
    listen 80;
    server_name web.{{DOMAIN}} docker.{{DOMAIN}};
    return 301 https://\$host\$request_uri;
}
server {
    listen 443 ssl;
    server_name web.{{DOMAIN}};
    ssl_certificate     /etc/nginx/ssl/web.{{DOMAIN}}.crt;
    ssl_certificate_key /etc/nginx/ssl/web.{{DOMAIN}}.key;
    auth_basic "Access restricted";
    auth_basic_user_file /etc/nginx/.htpasswd;
    location / {
        proxy_pass http://{{HQ_RTR_WAN.ip}}:8080;
        proxy_set_header Host \$host;
    }
}
server {
    listen 443 ssl;
    server_name docker.{{DOMAIN}};
    ssl_certificate     /etc/nginx/ssl/docker.{{DOMAIN}}.crt;
    ssl_certificate_key /etc/nginx/ssl/docker.{{DOMAIN}}.key;
    location / {
        proxy_pass http://{{BR_RTR_WAN.ip}}:8080;
        proxy_set_header Host \$host;
    }
}`
        },
        note: 'Сертификаты и ключи прокси кладут на ISP заранее (scp или выдача через ЦС). Не забудь открыть 443 на ISP и добавить iptables-разрешение до смены политики на экране.'
      }
    ],
    check: [
      { dev: 'HQ-SRV', cmd: 'openssl x509 -in /etc/pki/ca/hq-srv.crt -noout -dates', expect: 'notAfter — ровно через 30 дней' },
      { dev: 'HQ-CLI', cmd: 'curl -sI https://web.{{DOMAIN}}/ | head -3', expect: '200 БЕЗ флага -k, то есть доверие установлено' },
      { dev: 'HQ-CLI', cmd: 'curl -sI https://docker.{{DOMAIN}}/ | head -3', expect: '200' },
      { dev: 'HQ-CLI', cmd: 'echo | openssl s_client -connect {{ISP_BR.ip}}:443 -servername web.{{DOMAIN}} 2>/dev/null | grep "Verify return code"', expect: 'Verify return code: 0 (ok)' }
    ],
    report: [
      { req: 'пункт 3.4 — ЦС и сертификаты', cmd: 'openssl x509 -in /etc/pki/ca/ca.crt -noout -subject -dates\nopenssl x509 -in /etc/pki/ca/hq-srv.crt -noout -dates' },
      { req: 'в браузере', cmd: 'https://web.{{DOMAIN}} — скриншот замка и свойств сертификата' }
    ],
    pitfall: 'CN=IP вместо имени хоста — браузер ругается даже при доверенном ЦС. Срок 365 дней «по умолчанию» вместо 30 — отдельный снимаемый критерий. И доверие ставят только на клиент, забывая про сам прокси, который тоже проверяет цепочку.'
  }
);

window.DX_TASKS.push(
  {
    module: 3, num: 5, title: 'atop на HQ-SRV: непрерывный сбор с интервалом 7 минут', devices: ['HQ-SRV'], time: '8 мин',
    why: 'atop должен вести непрерывный мониторинг состояния сервера — процессор, оперативная память, дисковые операции, сетевые подключения — с интервалом сбора данных 7 минут. Интервал задают в конфигурации сервиса, иначе после перезагрузки вернётся дефолт.',
    steps: [
      {
        dev: 'HQ-SRV', text: 'Установить и задать интервал',
        cmd: 'apt-get install -y atop\nvim /etc/atop/atop.conf',
        file: { path: '/etc/atop/atop.conf', body: 'INTERVAL=420\nLOGOPTS="-a"\nMYGRP="root"' },
        note: '7 минут = 420 секунд. В старых версиях параметр лежит в /etc/default/atop и задаётся в минутах (7). Проверь, какой файл реально читает unit: systemctl cat atop.'
      },
      {
        dev: 'HQ-SRV', text: 'Непрерывный сбор и сетевые счётчики',
        cmd: `systemctl enable --now atop
systemctl status atop --no-pager | head -8
lsmod | grep netatop || modprobe netatop
ls -l /var/log/atop/ | tail -5`,
        note: 'Требование включает сетевые подключения — без модуля netatop их не будет, и это отдельный снимаемый пункт.'
      }
    ],
    check: [
      { dev: 'HQ-SRV', cmd: 'grep -i interval /etc/atop/atop.conf', expect: 'INTERVAL=420' },
      { dev: 'HQ-SRV', cmd: 'systemctl is-enabled atop', expect: 'enabled' },
      { dev: 'HQ-SRV', cmd: 'atop -r /var/log/atop/atop_$(date +%Y%m%d) -M 2>/dev/null | head -5', expect: 'история читается' }
    ],
    report: [{ req: 'пункт 3.5', cmd: 'systemctl status atop --no-pager\ngrep -i interval /etc/atop/atop.conf' }],
    pitfall: 'Запустить `atop 420` в интерактиве — это не настройка сервиса, балл не ставят. И не проверить, что логи пишутся: пустой /var/log/atop означает, что сервис не стартовал.'
  },
  {
    module: 3, num: 6, title: 'Принт-сервер CUPS: виртуальный PDF-принтер', devices: ['HQ-SRV', 'HQ-CLI'], time: '12 мин',
    why: 'На HQ-SRV публикуют виртуальный pdf-принтер, на HQ-CLI его подключают и назначают принтером по умолчанию. Проверяют не установку, а состояние: lpstat показывает принтер и имя по умолчанию.',
    steps: [
      {
        dev: 'HQ-SRV', text: 'Установить и открыть доступ',
        cmd: 'apt-get install -y cups cups-pdf\nvim /etc/cups/cupsd.conf',
        file: {
          path: '/etc/cups/cupsd.conf (фрагменты)',
          body: 'Port 631\nListen 0.0.0.0:631\n\n<Location />\n  Order allow,deny\n  Allow from {{HQ_RTR_V100.net}}/{{HQ_RTR_V100.pfx}}\n  Allow from {{HQ_RTR_V200.net}}/{{HQ_RTR_V200.pfx}}\n</Location>'
        }
      },
      {
        dev: 'HQ-SRV', text: 'Опубликовать принтер',
        cmd: `systemctl enable --now cups
lpadmin -p PDF -v cups-pdf:/ -m everywhere -E
lpadmin -p PDF -o printer-is-shared=true
lpstat -p -d`
      },
      { dev: 'HQ-SRV', text: 'Разрешить 631', cmd: 'iptables -A INPUT -p tcp --dport 631 -j ACCEPT\nservice iptables save' },
      {
        dev: 'HQ-CLI', text: 'Подключить и сделать по умолчанию',
        cmd: `apt-get install -y cups cups-client
lpadmin -p HQ-PDF -v ipp://{{HQ_SRV.ip}}:631/printers/PDF -m everywhere -E
lpadmin -d HQ-PDF
lpstat -p -d
echo "тест" | lp -d HQ-PDF`
      }
    ],
    check: [
      { dev: 'HQ-SRV', cmd: 'lpstat -p PDF', expect: 'printer PDF is idle — enabled, accepting jobs, shared' },
      { dev: 'HQ-CLI', cmd: 'lpstat -d', expect: 'system default destination: HQ-PDF' },
      { dev: 'HQ-SRV', cmd: 'ls /var/spool/cups-pdf/', expect: 'PDF появился после теста с клиента' }
    ],
    report: [{ req: 'пункт 3.6', cmd: 'lpstat -p -d' }],
    pitfall: 'Оставляют Listen localhost:631 — принтер не виден снаружи. На клиенте не выполняют lpadmin -d: принтер подключён, но не по умолчанию, а это отдельный критерий.'
  },
  {
    module: 3, num: 7, title: 'Инвентаризация HQ-SRV и HQ-CLI через Ansible', devices: ['BR-SRV'], time: '14 мин',
    why: 'Плейбук берут из Additional.iso из директории playbook, размещают в /etc/ansible; он собирает имя компьютера и IP-адрес и пишет отчёты в поддиректорию PC-INFO в формате .yml, где имя файла — имя инвентаризированной машины. Для этого пункта в инвентаре ровно две машины: HQ-SRV и HQ-CLI.',
    steps: [
      {
        dev: 'BR-SRV', text: 'Взять плейбук из ISO',
        cmd: `mount /dev/sr0 /media/cdrom 2>/dev/null
ls /media/cdrom/playbook/
cp /media/cdrom/playbook/*.yml /etc/ansible/
ls -l /etc/ansible/*.yml`
      },
      {
        dev: 'BR-SRV', text: 'Инвентарь для этого пункта',
        cmd: 'vim /etc/ansible/inventory-inv.yml',
        file: {
          path: '/etc/ansible/inventory-inv.yml',
          body: 'all:\n  hosts:\n    hq-srv.{{DOMAIN}}:\n      ansible_user: sshuser\n      ansible_port: {{SSH_PORT}}\n    hq-cli.{{DOMAIN}}:\n      ansible_user: sshuser\n      ansible_port: {{SSH_PORT}}'
        },
        note: 'Основной инвентарь из пункта 2.5 лучше не трогать — запуск с -i /etc/ansible/inventory-inv.yml, и четыре узла задания 2 останутся как были.'
      },
      {
        dev: 'BR-SRV', text: 'Если плейбука в ISO нет — собрать',
        cmd: 'vim /etc/ansible/playbook.yml',
        file: {
          path: '/etc/ansible/playbook.yml',
          body: `---
- name: Inventory workstations
  hosts: all
  gather_facts: yes
  tasks:
    - name: Collect name and address
      copy:
        content: |
          hostname: {{ '{{' }} ansible_facts.nodename {{ '}}' }}
          ip: {{ '{{' }} ansible_facts.default_ipv4.address {{ '}}' }}
        dest: "/etc/ansible/PC-INFO/{{ '{{' }} inventory_hostname_short {{ '}}' }}.yml"
      delegate_to: localhost`
        }
      },
      { dev: 'BR-SRV', text: 'Запуск', cmd: 'mkdir -p /etc/ansible/PC-INFO\nansible-playbook -i /etc/ansible/inventory-inv.yml /etc/ansible/playbook.yml' }
    ],
    check: [
      { dev: 'BR-SRV', cmd: 'ls -l /etc/ansible/PC-INFO/', expect: 'hq-srv.yml и hq-cli.yml' },
      { dev: 'BR-SRV', cmd: 'cat /etc/ansible/PC-INFO/hq-srv.yml', expect: 'заполненные hostname и ip' }
    ],
    report: [{ req: 'пункт 3.7', cmd: 'ansible-playbook /etc/ansible/playbook.yml\nls -l /etc/ansible/PC-INFO/\ncat /etc/ansible/PC-INFO/hq-cli.yml' }],
    pitfall: 'Файлы называют с доменом (hq-srv.au-team.irpo.yml) — а требуется имя компьютера, бери inventory_hostname_short или nodename. PC-INFO создают заранее: delegate_to localhost каталог не создаёт.'
  },
  {
    module: 3, num: 8, title: 'fail2ban на HQ-SRV: защита SSH от перебора', devices: ['HQ-SRV'], time: '8 мин',
    why: 'Три проверяемых числа: порт SSH ({{SSH_PORT}}), три неуспешные авторизации — адрес в бане, бан на 1 минуту. Правят jail.local, чтобы не трогать файлы поставки.',
    steps: [
      {
        dev: 'HQ-SRV', text: 'Установить и настроить',
        cmd: 'apt-get install -y fail2ban\nvim /etc/fail2ban/jail.local',
        file: {
          path: '/etc/fail2ban/jail.local',
          body: '[DEFAULT]\nbantime  = 60\nfindtime = 60\nmaxretry = 3\n\n[sshd]\nenabled  = true\nport     = {{SSH_PORT}}\nlogpath  = /var/log/secure\nbackend  = polling'
        },
        note: 'В ALT лог аутентификации чаще /var/log/secure, а не auth.log — проверь `ls -l /var/log/*secure* /var/log/auth*` и поставь тот, куда реально пишет sshd.'
      },
      { dev: 'HQ-SRV', text: 'Запуск', cmd: 'systemctl enable --now fail2ban\nfail2ban-client status\nfail2ban-client status sshd' }
    ],
    check: [
      { dev: 'HQ-SRV', cmd: 'fail2ban-client get sshd bantime', expect: '60' },
      { dev: 'HQ-SRV', cmd: 'fail2ban-client get sshd maxretry', expect: '3' },
      { dev: 'HQ-RTR', cmd: 'for i in 1 2 3 4; do ssh -p {{SSH_PORT}} wrong@{{HQ_SRV.ip}}; done', expect: 'после трёх попыток адрес заблокирован' },
      { dev: 'HQ-SRV', cmd: 'fail2ban-client status sshd', expect: 'Currently banned: 1' }
    ],
    report: [{ req: 'пункт 3.8', cmd: 'fail2ban-client status sshd' }],
    pitfall: 'Порт 22 вместо {{SSH_PORT}} — фильтр не срабатывает никогда. Неверный logpath — jail «активен», но банит ноль адресов. Разбанить себя: fail2ban-client set sshd unbanip <IP>.'
  },
  {
    module: 3, num: 9, title: 'Резервное копирование HQ-SRV (Кибер Бэкап 18)', devices: ['HQ-SRV', 'HQ-CLI'], time: '20 мин',
    why: 'На HQ-SRV разворачивают ПО для резервного копирования и восстановления с защитой от вирусов-шифровальщиков (рекомендован Кибер Бэкап 18 или функциональный аналог), настраивают подразделение irpo и администратора irpoadmin, ставят на HQ-CLI агент с функциями узла хранилища, создают устройство хранения /backup, план на директорию /etc со всеми поддиректориями и выполняют копирование.',
    steps: [
      {
        dev: 'HQ-SRV', text: 'Сервер управления',
        cmd: `mkdir -p /media/kib
mount /dev/sr1 /media/kib 2>/dev/null || mount /dev/sr0 /media/kib
ls /media/kib/
rpm -ivh /media/kib/*management-server*.rpm 2>/dev/null || apt-get install -y kiberbackup-management-server
systemctl enable --now kiberbackup-management
ss -tlnp | grep 9877`
      },
      {
        dev: 'HQ-CLI', text: 'Агент с функциями узла хранилища',
        cmd: `mount /dev/sr0 /mnt 2>/dev/null
rpm -ivh /mnt/*storage-node*.rpm 2>/dev/null || apt-get install -y kiberbackup-storage-node
mkdir -p /backup
chown kiberbackup:kiberbackup /backup 2>/dev/null || chmod 777 /backup`
      },
      {
        dev: 'HQ-SRV', text: 'Первичная настройка в веб-интерфейсе',
        cmd: 'открыть http://{{HQ_SRV.ip}}:9877',
        note: '1) принять лицензионное соглашение; 2) создать подразделение irpo; 3) создать пользователя с правами администратора irpoadmin / {{PASS}}; 4) Инфраструктура → добавить узел хранения: IP {{HQ_CLI.ip}}, путь /backup.'
      },
      {
        dev: 'HQ-SRV', text: 'План и выполнение копирования',
        cmd: 'создать план → Выполнить сейчас',
        note: 'Объект: Файлы и папки → /etc и все поддиректории. Хранилище: HQ-CLI → /backup. Обязательно запустить копирование вручную и дождаться статуса Completed — план сам по себе не выполняется. План на базу данных в этом КИМе не требуется.'
      }
    ],
    check: [
      { dev: 'HQ-SRV', cmd: 'ss -tlnp | grep 9877', expect: 'сервер управления слушает' },
      { dev: 'HQ-CLI', cmd: 'ls -l /backup', expect: 'видны данные задания' },
      { dev: 'HQ-SRV', cmd: 'в веб-интерфейсе: Активности', expect: 'Completed по плану на /etc' }
    ],
    report: [{ req: 'пункт 3.9', cmd: 'ls -l /backup' }, { req: 'в веб-интерфейсе', cmd: 'скриншот плана и активности со статусом Completed' }],
    pitfall: 'План создали, копирование не запустили — «выполните резервное копирование» это отдельный критерий. Узел хранения недоступен из-за фильтра на BR-FW. И защита от шифровальщиков (иммутабельное хранилище) — отдельная галка, если её просят, проверь что она стоит.'
  },
  {
    module: 3, num: 0, title: 'Итоговая проверка задания 3', devices: ['HQ-CLI', 'HQ-SRV', 'BR-SRV'], time: '6 мин',
    why: 'Финальный прогон с клиента: доменные пользователи из импорта, https без предупреждений, веб-аутентификация, принтер по умолчанию, мониторинг и наличие копии.',
    steps: [
      { dev: 'HQ-CLI', text: 'Сквозные проверки', cmd: 'id <логин_из_users.csv>\ncurl -sI http://web.{{DOMAIN}}/ | head -1\ncurl -su WEB:{{PASS}} -o /dev/null -w "%{http_code}\\n" http://web.{{DOMAIN}}/\ncurl -sI https://web.{{DOMAIN}}/ | head -3\ncurl -sI https://docker.{{DOMAIN}}/ | head -3\nlpstat -d' },
      { dev: 'HQ-SRV', text: 'Сервисы', cmd: 'systemctl status atop fail2ban cups httpd named --no-pager | grep Active\nopenssl x509 -in /etc/pki/ca/hq-srv.crt -noout -dates\ngrep -i interval /etc/atop/atop.conf' },
      { dev: 'BR-SRV', text: 'BR-сторона', cmd: 'docker ps\nls -l /etc/ansible/PC-INFO/\ncat /etc/ansible/PC-INFO/hq-cli.yml\nsamba-tool user list | tail -10' }
    ],
    report: [{ req: 'финал задания 3', cmd: 'curl -sI https://web.{{DOMAIN}}/\nfail2ban-client status sshd\nlpstat -p -d' }]
  }
);
