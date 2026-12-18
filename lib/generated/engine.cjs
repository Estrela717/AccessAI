/*! MTR open data © 香港铁路有限公司 · 香港特别行政区政府 · DATA.GOV.HK | https://data.gov.hk/en/terms-and-conditions */
"use strict";
var __create = Object.create;
var __defProp = Object.defineProperty;
var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
var __getOwnPropNames = Object.getOwnPropertyNames;
var __getProtoOf = Object.getPrototypeOf;
var __hasOwnProp = Object.prototype.hasOwnProperty;
var __commonJS = (cb, mod) => function __require() {
  return mod || (0, cb[__getOwnPropNames(cb)[0]])((mod = { exports: {} }).exports, mod), mod.exports;
};
var __export = (target, all) => {
  for (var name in all)
    __defProp(target, name, { get: all[name], enumerable: true });
};
var __copyProps = (to, from, except, desc) => {
  if (from && typeof from === "object" || typeof from === "function") {
    for (let key of __getOwnPropNames(from))
      if (!__hasOwnProp.call(to, key) && key !== except)
        __defProp(to, key, { get: () => from[key], enumerable: !(desc = __getOwnPropDesc(from, key)) || desc.enumerable });
  }
  return to;
};
var __toESM = (mod, isNodeMode, target) => (target = mod != null ? __create(__getProtoOf(mod)) : {}, __copyProps(
  // If the importer is in node compatibility mode or this is not an ESM
  // file that has been converted to a CommonJS file using a Babel-
  // compatible transform (i.e. "__esModule" has not been set), then set
  // "default" to the CommonJS "module.exports" for node compatibility.
  isNodeMode || !mod || !mod.__esModule ? __defProp(target, "default", { value: mod, enumerable: true }) : target,
  mod
));
var __toCommonJS = (mod) => __copyProps(__defProp({}, "__esModule", { value: true }), mod);

// dist/route-network.js
var require_route_network = __commonJS({
  "dist/route-network.js"(exports2, module2) {
    "use strict";
    (function() {
      "use strict";
      const nodes2 = [
        { id: "west", x: 100, y: 380, label: "云桥路西侧人行道" },
        { id: "junction", x: 250, y: 380, label: "云桥路西路口" },
        { id: "eastJunction", x: 430, y: 380, label: "云桥路中段" },
        { id: "eastSquare", x: 620, y: 380, label: "云桥路东侧广场" },
        { id: "hospitalSouth", x: 700, y: 380, label: "医院路南侧过街口" },
        { id: "hospitalForecourt", x: 700, y: 260, label: "医院前广场" },
        { id: "hospital", x: 700, y: 140, label: "云桥社区医院无台阶入口" },
        { id: "liftSouth", x: 430, y: 300, label: "E4 升降连接南侧" },
        { id: "liftNorth", x: 430, y: 220, label: "E4 升降连接北侧" },
        { id: "mallApproach", x: 430, y: 180, label: "商场入口前通道" },
        { id: "mall", x: 430, y: 100, label: "星河商场无台阶入口" },
        { id: "northCross", x: 250, y: 180, label: "公园东侧路口" },
        { id: "park", x: 110, y: 180, label: "云桥公园东入口" },
        { id: "rampSouth", x: 560, y: 300, label: "东侧坡道南端" },
        { id: "rampNorth", x: 560, y: 220, label: "东侧坡道北端" }
      ];
      const edges2 = [
        { id: "west-path", from: "west", to: "junction", distance: 150, label: "云桥路西段人行道", kind: "path", known: true, width: 180 },
        { id: "central-path", from: "junction", to: "eastJunction", distance: 180, label: "云桥路中段人行道", kind: "path", known: true, width: 160 },
        { id: "east-path", from: "eastJunction", to: "eastSquare", distance: 190, label: "云桥路东段人行道", kind: "path", known: true, width: 160 },
        { id: "north-link", from: "junction", to: "northCross", distance: 200, label: "公园东侧人行通道", kind: "path", known: true, width: 140 },
        { id: "park-path", from: "northCross", to: "park", distance: 140, label: "公园东入口通道", kind: "path", known: true, width: 180 },
        { id: "narrow-gallery", from: "northCross", to: "mallApproach", distance: 180, label: "商场西侧窄通道", kind: "path", known: true, width: 90 },
        { id: "mall-entry", from: "mallApproach", to: "mall", distance: 80, label: "商场平层入口通道", kind: "path", known: true, width: 180 },
        { id: "lift-approach", from: "eastJunction", to: "liftSouth", distance: 80, label: "升降设施南侧通道", kind: "path", known: true, width: 150 },
        { id: "lift-E4", from: "liftSouth", to: "liftNorth", distance: 30, label: "E4 无障碍升降连接", kind: "lift", known: true, width: 110, closedIn: ["liftClosed"] },
        { id: "lift-exit", from: "liftNorth", to: "mallApproach", distance: 40, label: "升降设施北侧通道", kind: "path", known: true, width: 150 },
        { id: "ramp-approach", from: "liftSouth", to: "rampSouth", distance: 130, label: "东侧坡道引道", kind: "path", known: true, width: 160 },
        { id: "east-ramp", from: "rampSouth", to: "rampNorth", distance: 100, label: "东侧无台阶坡道", kind: "ramp", known: true, width: 140 },
        { id: "ramp-exit", from: "rampNorth", to: "liftNorth", distance: 130, label: "坡道北侧连接通道", kind: "path", known: true, width: 150 },
        { id: "hospital-bottom", from: "eastSquare", to: "hospitalSouth", distance: 80, label: "医院路口人行道", kind: "path", known: true, width: 160 },
        { id: "hospital-crossing", from: "hospitalSouth", to: "hospitalForecourt", distance: 120, label: "医院路标注过街通道", kind: "crossing", known: true, width: 140 },
        { id: "hospital-entry", from: "hospitalForecourt", to: "hospital", distance: 120, label: "医院门诊入口连接通道", kind: "path", known: true, width: 150, closedIn: ["works"] },
        { id: "stairs-shortcut", from: "northCross", to: "mall", distance: 25, label: "商场台阶捷径", kind: "stairs", known: true, width: 160 },
        { id: "unknown-link", from: "rampNorth", to: "hospital", distance: 160, label: "待核验的医院侧通道", kind: "path", known: false, width: null }
      ];
      const destinations2 = [
        { id: "mall", name: "星河商场", nodeId: "mall" },
        { id: "hospital", name: "云桥社区医院", nodeId: "hospital" },
        { id: "park", name: "云桥公园", nodeId: "park" }
      ];
      const scenarios = {
        normal: { label: "设施正常", closedEdges: [] },
        liftClosed: { label: "E4 电梯停运", closedEdges: ["lift-E4"] },
        works: { label: "医院入口通道施工", closedEdges: ["hospital-entry"] }
      };
      const nodeById = new Map(nodes2.map(function(node) {
        return [node.id, node];
      }));
      const snapTolerance = 18;
      const own = function(object, key) {
        return Object.prototype.hasOwnProperty.call(object, key);
      };
      const round = function(value) {
        return Math.round(value * 1e3) / 1e3;
      };
      function project(x, y, edge2) {
        const from = nodeById.get(edge2.from), to = nodeById.get(edge2.to);
        const dx = to.x - from.x, dy = to.y - from.y;
        const t = Math.max(0, Math.min(1, ((x - from.x) * dx + (y - from.y) * dy) / (dx * dx + dy * dy)));
        const px = from.x + t * dx, py = from.y + t * dy;
        return { edge: edge2, t, x: px, y: py, gap: Math.hypot(x - px, y - py) };
      }
      function exclusion(edge2, scenario, minWidth) {
        if (!edge2.known || edge2.width === null) return "unknown";
        if (edge2.kind === "stairs") return "stairs";
        if (edge2.width < minWidth) return "width";
        if (scenarios[scenario].closedEdges.indexOf(edge2.id) !== -1) return scenario;
        return null;
      }
      function failure(status, message, origin, destination, reason) {
        return {
          status,
          origin: origin || null,
          destination: destination || null,
          distance: null,
          edges: [],
          points: [],
          steps: [],
          excludedReason: reason,
          message
        };
      }
      function plan(input) {
        if (!input || typeof input !== "object" || Array.isArray(input)) {
          return failure("invalid", "请提供演示起点坐标、目的地和通行需求。", null, null, "invalid-input");
        }
        const allowedParameters = ["x", "y", "destinationId", "scenario", "minWidth"];
        if (Object.keys(input).some(function(key) {
          return allowedParameters.indexOf(key) === -1;
        })) {
          return failure("invalid", "存在无法识别的规划参数，请检查起点和通行需求。", null, null, "invalid-input");
        }
        const x = input.x, y = input.y;
        const scenario = input.scenario === void 0 ? "normal" : input.scenario;
        const minWidth = input.minWidth === void 0 ? 80 : input.minWidth;
        const destination = destinations2.find(function(item) {
          return item.id === input.destinationId;
        });
        if (typeof x !== "number" || typeof y !== "number" || !Number.isFinite(x) || !Number.isFinite(y) || x < 0 || y < 0 || x > 800 || y > 520 || !destination || !own(scenarios, scenario) || minWidth !== 80 && minWidth !== 100) {
          return failure("invalid", "演示坐标、目的地或筛选参数无效。请在图内选择起点。", null, destination, "invalid-input");
        }
        const projections = edges2.map(function(edge2) {
          return project(x, y, edge2);
        }).filter(function(candidate) {
          return candidate.gap <= snapTolerance + 1e-9;
        }).sort(function(a, b) {
          return a.gap - b.gap;
        });
        const pickedOrigin = { x, y, label: "尚未确认的演示位置", edgeId: null };
        if (!projections.length) {
          return failure("off-network", "此处没有可确认的模拟人行路径。请直接选择图中通道，不会把起点跨越街区吸附到远处。", pickedOrigin, destination, "off-network");
        }
        const snap = projections.find(function(candidate) {
          return candidate.edge.kind !== "lift" && !exclusion(candidate.edge, scenario, minWidth);
        });
        if (!snap) {
          const nearest = projections[0];
          const reason = exclusion(nearest.edge, scenario, minWidth) || "lift-origin";
          if (reason === "unknown") return failure("unknown", "这段通道的信息不足，无法确认通行条件。请选择已有资料的人行路径。", pickedOrigin, destination, reason);
          const messages = {
            width: "所选通道宽度不符合当前需求，请选择其他已知人行路径。",
            stairs: "所选位置在台阶通道上，不能作为无台阶路线的起点。",
            liftClosed: "所选位置依赖停运设施，请在可通行的人行通道上确认起点。",
            works: "所选通道正在模拟施工封闭，请在可通行通道上确认起点。",
            "lift-origin": "请在电梯外的已知人行通道上确认起点，不能从升降连接内部开始。"
          };
          return failure("no-route", messages[reason] || "此处目前无法确认可通行的起点。", pickedOrigin, destination, reason);
        }
        const origin = {
          x: round(snap.x),
          y: round(snap.y),
          label: snap.edge.label + " · 演示起点",
          edgeId: snap.edge.id,
          snapDistance: round(snap.gap)
        };
        const originNode = { id: "@origin", x: origin.x, y: origin.y, label: "已确认的演示起点" };
        const adjacency = new Map(nodes2.map(function(node) {
          return [node.id, []];
        }));
        adjacency.set(originNode.id, []);
        const add = function(edge2, fromNode, toNode, distance, partial) {
          const arc = Object.assign({}, edge2, {
            from: fromNode.id,
            to: toNode.id,
            fromNode,
            toNode,
            distance,
            originalDistance: edge2.distance,
            partial: !!partial
          });
          adjacency.get(fromNode.id).push(arc);
        };
        edges2.forEach(function(edge2) {
          if (edge2.id === snap.edge.id || exclusion(edge2, scenario, minWidth)) return;
          const from = nodeById.get(edge2.from), to = nodeById.get(edge2.to);
          add(edge2, from, to, edge2.distance, false);
          add(edge2, to, from, edge2.distance, false);
        });
        const start = nodeById.get(snap.edge.from), end = nodeById.get(snap.edge.to);
        add(snap.edge, originNode, start, snap.edge.distance * snap.t, true);
        add(snap.edge, start, originNode, snap.edge.distance * snap.t, true);
        add(snap.edge, originNode, end, snap.edge.distance * (1 - snap.t), true);
        add(snap.edge, end, originNode, snap.edge.distance * (1 - snap.t), true);
        const distances = /* @__PURE__ */ new Map([[originNode.id, 0]]), previous = /* @__PURE__ */ new Map(), settled = /* @__PURE__ */ new Set();
        while (true) {
          let current = null, best = Infinity;
          distances.forEach(function(distance, id) {
            if (!settled.has(id) && distance < best) {
              current = id;
              best = distance;
            }
          });
          if (current === null || current === destination.nodeId) break;
          settled.add(current);
          adjacency.get(current).forEach(function(arc) {
            const next = best + arc.distance;
            if (next < (distances.get(arc.to) === void 0 ? Infinity : distances.get(arc.to))) {
              distances.set(arc.to, next);
              previous.set(arc.to, arc);
            }
          });
        }
        if (!distances.has(destination.nodeId)) {
          const works2 = scenario === "works" && destination.id === "hospital";
          return failure(
            "no-route",
            works2 ? "医院入口连接通道正在模拟施工，其他连接尚未核验，当前没有可用路线。" : "当前起点与目的地之间没有满足需求的已知路线。不会使用台阶、未知通道或跨越未连接的街区。",
            origin,
            destination,
            works2 ? "works" : "no-connected-accessible-route"
          );
        }
        let cursor = destination.nodeId;
        const traversed = [];
        while (cursor !== originNode.id) {
          const arc = previous.get(cursor);
          if (!arc) return failure("no-route", "当前无法建立连续通行路径，请重新确认起点。", origin, destination, "disconnected");
          if (arc.distance > 1e-9) traversed.unshift(Object.assign({}, arc, { distance: round(arc.distance) }));
          cursor = arc.from;
        }
        const points = [{ x: origin.x, y: origin.y }];
        traversed.forEach(function(arc) {
          points.push({ x: arc.toNode.x, y: arc.toNode.y });
        });
        const steps = traversed.map(function(arc) {
          const prefix = arc.kind === "lift" ? "使用" : arc.kind === "crossing" ? "通过标注的" : "沿";
          return {
            text: prefix + arc.label + "，约 " + Math.round(arc.distance) + " 米，到达" + arc.toNode.label + "。",
            distance: arc.distance,
            kind: arc.kind
          };
        });
        steps.push({ text: "已到达" + destination.name + "的演示无台阶入口。", distance: 0, kind: "path" });
        return {
          status: "ok",
          origin,
          destination,
          distance: round(distances.get(destination.nodeId)),
          edges: traversed,
          points,
          steps,
          message: "已根据确认起点动态规划。距离、宽度、设施和状态均为虚构演示数据，不能用于真实出行。"
        };
      }
      const network2 = {
        demo: true,
        coordinateSystem: "illustration",
        notice: "仅覆盖虚构云桥街区；坐标为示意图像素，不是真实经纬度。请勿将设备位置映射到此路网。",
        viewBox: { width: 800, height: 520 },
        snapTolerance,
        nodes: nodes2,
        edges: edges2,
        destinations: destinations2,
        scenarios,
        plan
      };
      if (typeof module2 !== "undefined" && module2.exports) module2.exports = network2;
      else window.ACCESS_NETWORK = network2;
    })();
  }
});

// src/core/index.ts
var index_exports = {};
__export(index_exports, {
  alternatives: () => alternatives,
  answer: () => answer,
  assistanceText: () => assistanceText,
  byId: () => byId,
  catalogSearch: () => catalogSearch,
  checked: () => checked,
  credit: () => credit,
  defaultWalk: () => defaultWalk,
  destinations: () => destinations,
  directoryUrl: () => directoryUrl,
  edge: () => edge,
  edges: () => edges,
  facility: () => facility,
  findTopics: () => findTopics,
  groups: () => groups,
  identify: () => identify,
  initialAssistance: () => initialAssistance,
  instruction: () => instruction,
  kmService: () => kmService,
  labels: () => labels,
  limit: () => limit,
  lines: () => lines,
  lookup: () => lookup,
  matches: () => matches,
  nameOf: () => nameOf,
  nodes: () => nodes,
  options: () => options,
  passNote: () => passNote,
  planRail: () => planRail,
  planWalk: () => planWalk,
  point: () => point,
  profiles: () => profiles,
  railNotice: () => railNotice,
  requestCard: () => requestCard,
  retrieve: () => retrieve,
  stationLines: () => stationLines,
  stationUrl: () => stationUrl,
  stations: () => stations,
  topics: () => topics,
  transferNames: () => transferNames,
  transferOptions: () => transferOptions,
  validWalk: () => validWalk,
  validateState: () => validateState,
  walkName: () => walkName,
  walkNotice: () => walkNotice,
  workAt: () => workAt,
  works: () => works,
  worksUrl: () => worksUrl,
  zh: () => zh,
  zoneOf: () => zoneOf
});
module.exports = __toCommonJS(index_exports);

// data/transit.json
var transit_default = { checked: "2026-12-18", hashes: { "mtr_lines_and_stations.csv": "e0e781152e2e6c5f6d7763262acbae76577b71ca4c66b4b7b72a97252175e0c3", "barrier_free_facility_category.csv": "84ba231566dab0a7ae3f87f9a702f234040fb8b1aea95faf6fe135ab5973f963", "barrier_free_facilities.csv": "f220d56aab3fc129aec4d6ca5ebb57b6e1db70491eb23d1e5d2cc041b8c66daf" }, labels: { VJ1: "失明人士引導徑", VJ2: "扶手電梯發聲提示器", VJ3: "月台黃色凸條", VJ4: "發聲器", VJ5: "點字板", VJ6: "色彩分明的扶手桿", VJ7: "蜂鳴聲", VJ8: "色彩鮮明的欄障", VIn1: "觸覺車站佈置圖", VIn2: "改裝障礙物", MJ1: "闊閘機", MJ2: "手攜式或活動摺板", MJ3: "多用途空間", MJ4: "無障礙洗手間 (閘外區域)", MJ5: "無障礙洗手間 (已付車費區域)", MJ6: "無障礙洗手間 (職員專用區域)", MJ8: "電動輪椅專用充電插座", MJ7: "無障礙接駁服務 (到站後請聯絡車站職員安排)", HJ1: "感應環迴系統", HJ2: "乘客資訊顯示系統", HJ3: "閃燈路綫圖", HJ4: "動感行車路綫圖", HJ5: "列車上的資訊", HJ6: "液晶顯示資趣台", HJ7: "港鐵車廂電視屏幕", HIn1: "諮詢卡", HJ8: "列車上的資訊", AJ1: "同一層", AJ2: "斜道", AJ3: "升降機 - 閘外區域", AJ4: "升降機 - 閘外區域 (非港鐵管理的設施)", AJ5: "輪椅升降台", AJ6: "輪椅輔助車", AJ7: "輪椅升降台 (非港鐵管理的設施)", AJ8: "升降機 - 已付車費區域", AJ9: "垂直升降台" }, stations: [{ id: "DIS", number: "55", name: "迪士尼", en: "Disneyland Resort", yes: { AJ1: "A 出口", AJ8: "", HIn1: "", HJ1: "", HJ2: "", MJ1: "", MJ2: "", MJ3: "", VIn2: "", VJ1: "", VJ2: "", VJ4: "", VJ5: "", VJ6: "", VJ7: "", VJ8: "" } }, { id: "SUN", number: "54", name: "欣澳", en: "Sunny Bay", yes: { AJ2: "A 出口", AJ8: "", HIn1: "", HJ1: "", HJ2: "", HJ3: "", HJ6: "", MJ1: "", MJ2: "", MJ3: "", MJ5: "", VIn1: "", VIn2: "", VJ1: "", VJ2: "", VJ4: "", VJ5: "", VJ6: "", VJ7: "", VJ8: "" } }, { id: "ADM", number: "2", name: "金鐘", en: "Admiralty", yes: { AJ3: "E 出口", AJ5: "A 和 D 出口", AJ8: "", HIn1: "", HJ1: "", HJ2: "", HJ3: "", HJ4: "", HJ6: "", HJ7: "", MJ1: "", MJ2: "", MJ3: "", MJ5: "", VIn1: "", VIn2: "", VJ1: "", VJ2: "", VJ4: "", VJ5: "", VJ6: "", VJ7: "" } }, { id: "EXC", number: "94", name: "會展", en: "Exhibition Centre", yes: { AJ2: "A2, B1和B2出口", AJ3: "A1, A2, A3, B1, B2和B3出口", AJ8: "", HIn1: "", HJ1: "", HJ2: "", HJ4: "", HJ7: "", MJ1: "", MJ2: "", MJ3: "", MJ5: "", VIn1: "", VIn2: "", VJ1: "", VJ2: "", VJ4: "", VJ5: "", VJ6: "", VJ7: "", VJ8: "" } }, { id: "HUH", number: "64", name: "紅磡", en: "Hung Hom", yes: { AJ1: "A1, B1, C1, C2, C3, D1 和 D5 出口", AJ3: "A, B2, C1, C3 出口和隧道", AJ4: "A1, C2 和 D1 出口", AJ8: "", HIn1: "", HJ1: "", HJ2: "", HJ4: "", HJ7: "", MJ1: "", MJ2: "", MJ3: "", MJ4: "", MJ5: "", VIn1: "", VIn2: "", VJ1: "", VJ2: "", VJ4: "", VJ5: "", VJ6: "", VJ7: "", VJ8: "" } }, { id: "MKK", number: "65", name: "旺角東", en: "Mong Kok East", yes: { AJ1: "B, C 和 D 出口", AJ8: "", HIn1: "", HJ1: "", HJ2: "", HJ4: "", HJ7: "", MJ1: "", MJ2: "", MJ3: "", MJ5: "", VIn1: "", VIn2: "", VJ1: "", VJ2: "", VJ3: "", VJ4: "", VJ5: "", VJ6: "", VJ7: "", VJ8: "" } }, { id: "KOT", number: "8", name: "九龍塘", en: "Kowloon Tong", yes: { AJ1: "G1 和 H 出口", AJ3: "D、 E 和 F 出口", AJ4: "C2 出口", AJ8: "", HIn1: "", HJ1: "", HJ2: "", HJ3: "", HJ4: "", HJ6: "", HJ7: "", MJ1: "", MJ2: "", MJ3: "", MJ5: "", MJ8: "", VIn1: "", VIn2: "", VJ1: "", VJ2: "", VJ3: "", VJ4: "", VJ5: "", VJ6: "", VJ7: "", VJ8: "" } }, { id: "TAW", number: "67", name: "大圍", en: "Tai Wai", yes: { AJ1: "A、B、C 和 D 出口", AJ8: "", HIn1: "", HJ1: "", HJ2: "", HJ4: "", HJ7: "", MJ1: "", MJ2: "", MJ3: "", MJ5: "", VIn1: "", VIn2: "", VJ1: "", VJ2: "", VJ3: "", VJ4: "", VJ5: "", VJ6: "", VJ7: "", VJ8: "" } }, { id: "SHT", number: "68", name: "沙田", en: "Sha Tin", yes: { AJ1: "A 和 B 出口", AJ2: "B 出口", AJ8: "", HIn1: "", HJ1: "", HJ2: "", HJ4: "", HJ7: "", MJ1: "", MJ2: "", MJ3: "", MJ5: "", VIn1: "", VIn2: "", VJ1: "", VJ2: "", VJ3: "", VJ4: "", VJ5: "", VJ6: "", VJ7: "", VJ8: "" } }, { id: "FOT", number: "69", name: "火炭", en: "Fo Tan", yes: { AJ1: "A 和 C 出口", AJ3: "B 出口", AJ8: "", HIn1: "", HJ1: "", HJ2: "", HJ4: "", HJ7: "", MJ1: "", MJ2: "", MJ3: "", MJ5: "", VIn1: "", VIn2: "", VJ1: "", VJ2: "", VJ3: "", VJ4: "", VJ5: "", VJ6: "", VJ7: "", VJ8: "" } }, { id: "UNI", number: "71", name: "大學", en: "University", yes: { AJ1: "A 出口", AJ2: "B 和 D 出口", AJ3: "C 出口", AJ8: "", HIn1: "", HJ1: "", HJ2: "", HJ4: "", HJ7: "", MJ1: "", MJ2: "", MJ3: "", MJ5: "", VIn1: "", VIn2: "", VJ1: "", VJ2: "", VJ3: "", VJ4: "", VJ5: "", VJ6: "", VJ7: "", VJ8: "" } }, { id: "TAP", number: "72", name: "大埔墟", en: "Tai Po Market", yes: { AJ1: "B 出口", AJ8: "", HIn1: "", HJ1: "", HJ2: "", HJ4: "", HJ7: "", MJ1: "", MJ2: "", MJ3: "", MJ5: "", VIn1: "", VIn2: "", VJ1: "", VJ2: "", VJ3: "", VJ4: "", VJ5: "", VJ6: "", VJ7: "", VJ8: "" } }, { id: "TWO", number: "73", name: "太和", en: "Tai Wo", yes: { AJ4: "A 和 B 出口經太和商場", AJ8: "", HIn1: "", HJ1: "", HJ2: "", HJ4: "", HJ7: "", MJ1: "", MJ2: "", MJ3: "", MJ5: "", VIn1: "", VIn2: "", VJ1: "", VJ2: "", VJ3: "", VJ4: "", VJ5: "", VJ6: "", VJ7: "", VJ8: "" } }, { id: "FAN", number: "74", name: "粉嶺", en: "Fanling", yes: { AJ1: "B 出口", AJ2: "C 出口", AJ7: "A 出口", AJ8: "", HIn1: "", HJ1: "", HJ2: "", HJ4: "", HJ7: "", MJ1: "", MJ2: "", MJ3: "", MJ5: "", VIn1: "", VIn2: "", VJ1: "", VJ2: "", VJ3: "", VJ4: "", VJ5: "", VJ6: "", VJ7: "", VJ8: "" } }, { id: "SHS", number: "75", name: "上水", en: "Sheung Shui", yes: { AJ1: "A1、A4、C 和 E 出口", AJ2: "D1 和 D2 出口", AJ8: "", HIn1: "", HJ1: "", HJ2: "", HJ4: "", HJ7: "", MJ1: "", MJ2: "", MJ3: "", MJ5: "", VIn1: "", VIn2: "", VJ1: "", VJ2: "", VJ3: "", VJ4: "", VJ5: "", VJ6: "", VJ7: "", VJ8: "" } }, { id: "LMC", number: "78", name: "落馬洲", en: "Lok Ma Chau", yes: { AJ1: "入境大堂 出境大堂", AJ3: "入境大堂 出境大堂", AJ8: "", HIn1: "", HJ1: "", HJ2: "", HJ4: "", HJ7: "", MJ1: "", MJ2: "", MJ3: "", MJ4: "", MJ5: "", VIn1: "", VIn2: "", VJ1: "", VJ2: "", VJ3: "", VJ4: "", VJ5: "", VJ6: "", VJ7: "", VJ8: "" } }, { id: "LOW", number: "76", name: "羅湖", en: "Lo Wu", yes: { AJ1: "入境大堂 出境大堂", AJ3: "入境大堂 出境大堂", AJ8: "", HIn1: "", HJ1: "", HJ2: "", HJ4: "", HJ7: "", MJ1: "", MJ2: "", MJ3: "", MJ4: "", MJ5: "", VIn1: "", VIn2: "", VJ1: "", VJ2: "", VJ3: "", VJ4: "", VJ5: "", VJ6: "", VJ7: "", VJ8: "" } }, { id: "KET", number: "83", name: "堅尼地城", en: "Kennedy Town", yes: { AJ2: "A 和 B 出口", AJ3: "A 和 B 出口", AJ8: "", HIn1: "", HJ1: "", HJ2: "", HJ3: "", HJ5: "", MJ1: "", MJ2: "", MJ3: "", MJ4: "", VIn1: "", VIn2: "", VJ1: "", VJ2: "", VJ4: "", VJ5: "", VJ6: "", VJ7: "", VJ8: "" } }, { id: "HKU", number: "82", name: "香港大學", en: "HKU", yes: { AJ2: "A1, B2 和 C1 出口", AJ3: "A1, A2, B2 和 C1 出口", AJ8: "", HIn1: "", HJ1: "", HJ2: "", HJ3: "", HJ5: "", MJ1: "", MJ2: "", MJ3: "", MJ5: "", VIn1: "", VIn2: "", VJ1: "", VJ2: "", VJ4: "", VJ5: "", VJ6: "", VJ7: "", VJ8: "" } }, { id: "SYP", number: "81", name: "西營盤", en: "Sai Ying Pun", yes: { AJ2: "A1, B1, B2 和 C 出口", AJ3: "A1, B1, B2, B3 和 C 出口", AJ8: "", HIn1: "", HJ1: "", HJ2: "", HJ3: "", HJ5: "", MJ1: "", MJ2: "", MJ3: "", MJ5: "", VIn1: "", VIn2: "", VJ1: "", VJ2: "", VJ4: "", VJ5: "", VJ6: "", VJ7: "", VJ8: "" } }, { id: "SHW", number: "26", name: "上環", en: "Sheung Wan", yes: { AJ3: "E3 出口", AJ6: "A1 只供出口", AJ8: "", HIn1: "", HJ1: "", HJ2: "", HJ3: "", HJ5: "", MJ1: "", MJ2: "", MJ3: "", MJ5: "", VIn1: "", VIn2: "", VJ1: "", VJ2: "", VJ4: "", VJ5: "", VJ6: "", VJ7: "", VJ8: "" } }, { id: "CEN", number: "1", name: "中環", en: "Central", yes: { AJ3: "A 出口", AJ8: "", HIn1: "", HJ1: "", HJ2: "", HJ3: "", HJ5: "", MJ1: "", MJ2: "", MJ3: "", MJ5: "", VIn1: "", VIn2: "", VJ1: "", VJ2: "", VJ4: "", VJ5: "", VJ6: "", VJ7: "", VJ8: "" } }, { id: "WAC", number: "27", name: "灣仔", en: "Wan Chai", yes: { AJ3: "A4 出口", AJ8: "", HIn1: "", HJ1: "", HJ2: "", HJ3: "", HJ5: "", MJ1: "", MJ2: "", MJ3: "", MJ6: "", VIn1: "", VIn2: "", VJ1: "", VJ2: "", VJ4: "", VJ5: "", VJ6: "", VJ7: "", VJ8: "" } }, { id: "CAB", number: "28", name: "銅鑼灣", en: "Causeway Bay", yes: { AJ3: "D1 出口", AJ8: "", HIn1: "", HJ1: "", HJ2: "", HJ3: "", HJ5: "", MJ1: "", MJ2: "", MJ3: "", MJ6: "", VIn1: "", VIn2: "", VJ1: "", VJ2: "", VJ4: "", VJ5: "", VJ6: "", VJ7: "", VJ8: "" } }, { id: "TIH", number: "29", name: "天后", en: "Tin Hau", yes: { AJ8: "", AJ9: "", HIn1: "", HJ1: "", HJ2: "", HJ3: "", HJ5: "", MJ1: "", MJ2: "", MJ3: "", MJ6: "", VIn1: "", VIn2: "", VJ1: "", VJ2: "", VJ4: "", VJ5: "", VJ6: "", VJ7: "", VJ8: "" } }, { id: "FOH", number: "30", name: "炮台山", en: "Fortress Hill", yes: { AJ6: "B 出口", AJ8: "", HIn1: "", HJ1: "", HJ2: "", HJ3: "", HJ5: "", MJ1: "", MJ2: "", MJ3: "", MJ6: "", VIn1: "", VIn2: "", VJ1: "", VJ2: "", VJ4: "", VJ5: "", VJ6: "", VJ7: "", VJ8: "" } }, { id: "NOP", number: "31", name: "北角", en: "North Point", yes: { AJ3: "B1 出口", AJ8: "", HIn1: "", HJ1: "", HJ2: "", HJ3: "", HJ5: "", MJ1: "", MJ2: "", MJ3: "", MJ5: "", VIn1: "", VIn2: "", VJ1: "", VJ2: "", VJ4: "", VJ5: "", VJ6: "", VJ7: "", VJ8: "" } }, { id: "QUB", number: "32", name: "鰂魚涌", en: "Quarry Bay", yes: { AJ2: "A 和 C 出口", AJ8: "", HIn1: "", HJ1: "", HJ2: "", HJ3: "", HJ5: "", MJ1: "", MJ2: "", MJ3: "", MJ5: "", VIn1: "", VIn2: "", VJ1: "", VJ2: "", VJ4: "", VJ5: "", VJ6: "", VJ7: "", VJ8: "" } }, { id: "TAK", number: "33", name: "太古", en: "Tai Koo", yes: { AJ3: "D 出口", AJ8: "", HIn1: "", HJ1: "", HJ2: "", HJ3: "", HJ5: "", MJ1: "", MJ2: "", MJ3: "", MJ6: "", MJ7: "", VIn1: "", VIn2: "", VJ1: "", VJ2: "", VJ4: "", VJ5: "", VJ6: "", VJ7: "", VJ8: "" } }, { id: "SWH", number: "34", name: "西灣河", en: "Sai Wan Ho", yes: { AJ3: "B 出口", AJ8: "", HIn1: "", HJ1: "", HJ2: "", HJ3: "", HJ5: "", MJ1: "", MJ2: "", MJ3: "", MJ6: "", VIn1: "", VIn2: "", VJ1: "", VJ2: "", VJ4: "", VJ5: "", VJ6: "", VJ7: "", VJ8: "" } }, { id: "SKW", number: "35", name: "筲箕灣", en: "Shau Kei Wan", yes: { AJ2: "B2、B3 和 D1 出口", AJ3: "B1 出口", AJ8: "", HIn1: "", HJ1: "", HJ2: "", HJ3: "", HJ5: "", MJ1: "", MJ2: "", MJ3: "", MJ6: "", VIn1: "", VIn2: "", VJ1: "", VJ2: "", VJ4: "", VJ5: "", VJ6: "", VJ7: "", VJ8: "" } }, { id: "HFC", number: "36", name: "杏花邨", en: "Heng Fa Chuen", yes: { AJ4: "A 出口", AJ8: "", HIn1: "", HJ1: "", HJ2: "", HJ3: "", HJ5: "", MJ1: "", MJ2: "", MJ3: "", MJ6: "", VIn1: "", VIn2: "", VJ1: "", VJ2: "", VJ4: "", VJ5: "", VJ6: "", VJ7: "", VJ8: "" } }, { id: "CHW", number: "37", name: "柴灣", en: "Chai Wan", yes: { AJ4: "A 和 D 出口", AJ8: "", HIn1: "", HJ1: "", HJ2: "", HJ3: "", HJ5: "", MJ1: "", MJ2: "", MJ3: "", MJ6: "", VIn1: "", VIn2: "", VJ1: "", VJ2: "", VJ4: "", VJ5: "", VJ6: "", VJ7: "", VJ8: "" } }, { id: "WHA", number: "85", name: "黃埔", en: "Whampoa", yes: { AJ2: "A出口", AJ3: "A出口及德安街", AJ8: "", HIn1: "", HJ1: "", HJ2: "", HJ3: "", HJ5: "", MJ1: "", MJ2: "", MJ3: "", MJ5: "", VIn1: "", VIn2: "", VJ1: "", VJ2: "", VJ4: "", VJ5: "", VJ6: "", VJ7: "", VJ8: "" } }, { id: "HOM", number: "84", name: "何文田", en: "Ho Man Tin", yes: { AJ2: "A1, A2, A3 及B2 出口", AJ3: "A1, A2, A3, B1 及B2 出口", AJ8: "", HIn1: "", HJ1: "", HJ2: "", HJ3: "", HJ4: "", HJ6: "", HJ7: "", MJ1: "", MJ2: "", MJ3: "", MJ5: "", VIn1: "", VIn2: "", VJ1: "", VJ2: "", VJ3: "", VJ4: "", VJ5: "", VJ6: "", VJ7: "", VJ8: "" } }, { id: "YMT", number: "5", name: "油麻地", en: "Yau Ma Tei", yes: { AJ3: "B 出口", AJ5: "A1 出口", AJ8: "", HIn1: "", HJ1: "", HJ2: "", HJ3: "", HJ5: "", MJ1: "", MJ2: "", MJ3: "", MJ5: "", VIn1: "", VIn2: "", VJ1: "", VJ2: "", VJ4: "", VJ5: "", VJ6: "", VJ7: "", VJ8: "" } }, { id: "MOK", number: "6", name: "旺角", en: "Mong Kok", yes: { AJ3: "A1 出口", AJ8: "", HIn1: "", HJ1: "", HJ2: "", HJ3: "", HJ5: "", MJ1: "", MJ2: "", MJ3: "", MJ5: "", VIn1: "", VIn2: "", VJ1: "", VJ2: "", VJ4: "", VJ5: "", VJ6: "", VJ7: "", VJ8: "" } }, { id: "PRE", number: "16", name: "太子", en: "Prince Edward", yes: { AJ3: "E 出口", AJ5: "B1 出口", AJ8: "", HIn1: "", HJ1: "", HJ2: "", HJ3: "", HJ5: "", MJ1: "", MJ2: "", MJ3: "", MJ5: "", VIn1: "", VIn2: "", VJ1: "", VJ2: "", VJ4: "", VJ5: "", VJ6: "", VJ7: "", VJ8: "" } }, { id: "SKM", number: "7", name: "石硤尾", en: "Shek Kip Mei", yes: { AJ2: "C 出口", AJ3: "B 出口", AJ5: "C 出口", AJ8: "", HIn1: "", HJ1: "", HJ2: "", HJ3: "", HJ5: "", MJ1: "", MJ2: "", MJ3: "", MJ6: "", VIn1: "", VIn2: "", VJ1: "", VJ2: "", VJ4: "", VJ5: "", VJ6: "", VJ7: "", VJ8: "" } }, { id: "LOF", number: "9", name: "樂富", en: "Lok Fu", yes: { AJ2: "A 和 B 出口", AJ8: "", HIn1: "", HJ1: "", HJ2: "", HJ3: "", HJ5: "", MJ1: "", MJ2: "", MJ3: "", MJ6: "", VIn1: "", VIn2: "", VJ1: "", VJ2: "", VJ4: "", VJ5: "", VJ6: "", VJ7: "", VJ8: "" } }, { id: "WTS", number: "10", name: "黃大仙", en: "Wong Tai Sin", yes: { AJ3: "D1 出口", AJ5: "C1 出口", AJ8: "", HIn1: "", HJ1: "", HJ2: "", HJ3: "", HJ5: "", MJ1: "", MJ2: "", MJ3: "", MJ6: "", VIn1: "", VIn2: "", VJ1: "", VJ2: "", VJ4: "", VJ5: "", VJ6: "", VJ7: "", VJ8: "" } }, { id: "DIH", number: "11", name: "鑽石山", en: "Diamond Hill", yes: { AJ2: "A2 出口", AJ3: "A1 和 B 出口", AJ5: "A1 出口", AJ8: "", HIn1: "", HJ1: "", HJ2: "", HJ3: "", HJ4: "", HJ6: "", HJ7: "", MJ1: "", MJ2: "", MJ3: "", MJ5: "", VIn1: "", VIn2: "", VJ1: "", VJ2: "", VJ4: "", VJ5: "", VJ6: "", VJ7: "", VJ8: "" } }, { id: "CHH", number: "12", name: "彩虹", en: "Choi Hung", yes: { AJ2: "C2 和 C4 出口", AJ8: "", HIn1: "", HJ1: "", HJ2: "", HJ3: "", HJ5: "", MJ1: "", MJ2: "", MJ3: "", MJ6: "", VIn1: "", VIn2: "", VJ1: "", VJ2: "", VJ4: "", VJ5: "", VJ6: "", VJ7: "", VJ8: "" } }, { id: "KOB", number: "13", name: "九龍灣", en: "Kowloon Bay", yes: { AJ1: "B 出口", AJ3: "C 出口", AJ4: "A 出口", AJ7: "A 出口", AJ8: "", HIn1: "", HJ1: "", HJ2: "", HJ3: "", HJ5: "", MJ1: "", MJ2: "", MJ3: "", MJ6: "", VIn1: "", VIn2: "", VJ1: "", VJ2: "", VJ4: "", VJ5: "", VJ6: "", VJ7: "", VJ8: "" } }, { id: "NTK", number: "14", name: "牛頭角", en: "Ngau Tau Kok", yes: { AJ2: "", AJ8: "", HIn1: "", HJ1: "", HJ2: "", HJ3: "", HJ5: "", MJ1: "", MJ2: "", MJ3: "", MJ5: "", VIn1: "", VIn2: "", VJ1: "", VJ2: "", VJ4: "", VJ5: "", VJ6: "", VJ7: "", VJ8: "" } }, { id: "KWT", number: "15", name: "觀塘", en: "Kwun Tong", yes: { AJ3: "A1 出口", AJ4: "A2 和 D2 出口", AJ8: "", HIn1: "", HJ1: "", HJ2: "", HJ3: "", HJ5: "", MJ1: "", MJ2: "", MJ3: "", MJ6: "", VIn1: "", VIn2: "", VJ1: "", VJ2: "", VJ4: "", VJ5: "", VJ6: "", VJ7: "", VJ8: "" } }, { id: "LAT", number: "38", name: "藍田", en: "Lam Tin", yes: { AJ2: "C 出口", AJ8: "", HIn1: "", HJ1: "", HJ2: "", HJ3: "", HJ5: "", MJ1: "", MJ2: "", MJ3: "", MJ6: "", MJ7: "", VIn1: "", VIn2: "", VJ1: "", VJ2: "", VJ4: "", VJ5: "", VJ6: "", VJ7: "", VJ8: "" } }, { id: "YAT", number: "48", name: "油塘", en: "Yau Tong", yes: { AJ1: "B1 和 B2 出口", AJ3: "B2 出口", AJ4: "A1 出口", AJ8: "", HIn1: "", HJ1: "", HJ2: "", HJ3: "", HJ5: "", MJ1: "", MJ2: "", MJ3: "", MJ5: "", VIn1: "", VIn2: "", VJ1: "", VJ2: "", VJ4: "", VJ5: "", VJ6: "", VJ7: "", VJ8: "" } }, { id: "TIK", number: "49", name: "調景嶺", en: "Tiu Keng Leng", yes: { AJ1: "A1、A2 和 B 出口", AJ8: "", HIn1: "", HJ1: "", HJ2: "", HJ3: "", HJ5: "", MJ1: "", MJ2: "", MJ3: "", MJ5: "", VIn1: "", VIn2: "", VJ1: "", VJ2: "", VJ4: "", VJ5: "", VJ6: "", VJ7: "", VJ8: "" } }, { id: "WKS", number: "103", name: "烏溪沙", en: "Wu Kai Sha", yes: { AJ1: "B 出口", AJ4: "A 出口", AJ8: "", HIn1: "", HJ1: "", HJ2: "", HJ4: "", HJ7: "", MJ1: "", MJ2: "", MJ3: "", MJ5: "", VIn1: "", VIn2: "", VJ1: "", VJ2: "", VJ3: "", VJ4: "", VJ5: "", VJ6: "", VJ7: "", VJ8: "" } }, { id: "MOS", number: "102", name: "馬鞍山", en: "Ma On Shan", yes: { AJ1: "A 和 B 出口", AJ8: "", HIn1: "", HJ1: "", HJ2: "", HJ4: "", HJ7: "", MJ1: "", MJ2: "", MJ3: "", MJ5: "", VIn1: "", VIn2: "", VJ1: "", VJ2: "", VJ3: "", VJ4: "", VJ5: "", VJ6: "", VJ7: "", VJ8: "" } }, { id: "HEO", number: "101", name: "恆安", en: "Heng On", yes: { AJ2: "A 、 B 和 C 出口", AJ8: "", HIn1: "", HJ1: "", HJ2: "", HJ4: "", HJ5: "", HJ7: "", MJ1: "", MJ2: "", MJ3: "", MJ5: "", VIn1: "", VIn2: "", VJ1: "", VJ2: "", VJ3: "", VJ4: "", VJ5: "", VJ6: "", VJ7: "", VJ8: "" } }, { id: "TSH", number: "100", name: "大水坑", en: "Tai Shui Hang", yes: { AJ3: "A 和 B 出口", AJ8: "", HIn1: "", HJ1: "", HJ2: "", HJ4: "", HJ5: "", HJ7: "", MJ1: "", MJ2: "", MJ3: "", MJ5: "", VIn1: "", VIn2: "", VJ1: "", VJ2: "", VJ3: "", VJ4: "", VJ5: "", VJ6: "", VJ7: "", VJ8: "" } }, { id: "SHM", number: "99", name: "石門", en: "Shek Mun", yes: { AJ2: "B、C 和 D 出口", AJ8: "", HIn1: "", HJ1: "", HJ2: "", HJ4: "", HJ5: "", HJ7: "", MJ1: "", MJ2: "", MJ3: "", MJ5: "", VIn1: "", VIn2: "", VJ1: "", VJ2: "", VJ3: "", VJ4: "", VJ5: "", VJ6: "", VJ7: "", VJ8: "" } }, { id: "CIO", number: "98", name: "第一城", en: "City One", yes: { AJ2: "A、B、 C 和 D 出口", AJ8: "", HIn1: "", HJ1: "", HJ2: "", HJ4: "", HJ7: "", MJ1: "", MJ2: "", MJ3: "", MJ5: "", VIn1: "", VIn2: "", VJ1: "", VJ2: "", VJ3: "", VJ4: "", VJ5: "", VJ6: "", VJ7: "", VJ8: "" } }, { id: "STW", number: "97", name: "沙田圍", en: "Sha Tin Wai", yes: { AJ2: "A、B、 C 和 D 出口", AJ8: "", HIn1: "", HJ1: "", HJ2: "", HJ4: "", HJ7: "", MJ1: "", MJ2: "", MJ3: "", MJ5: "", VIn1: "", VIn2: "", VJ1: "", VJ2: "", VJ3: "", VJ4: "", VJ5: "", VJ6: "", VJ7: "", VJ8: "" } }, { id: "CKT", number: "96", name: "車公廟", en: "Che Kung Temple", yes: { AJ2: "B、 C 和 D 出口", AJ3: "F 出口", AJ8: "", HIn1: "", HJ1: "", HJ2: "", HJ4: "", HJ7: "", MJ1: "", MJ2: "", MJ3: "", MJ5: "", VIn1: "", VIn2: "", VJ1: "", VJ2: "", VJ3: "", VJ4: "", VJ5: "", VJ6: "", VJ7: "", VJ8: "" } }, { id: "HIK", number: "90", name: "顯徑", en: "Hin Keng", yes: { AJ1: "A 出口", AJ2: "A 出口", AJ8: "", HIn1: "", HJ1: "", HJ2: "", HJ4: "", HJ7: "", MJ1: "", MJ2: "", MJ3: "", MJ5: "", VIn1: "", VIn2: "", VJ1: "", VJ2: "", VJ4: "", VJ5: "", VJ6: "", VJ7: "", VJ8: "" } }, { id: "KAT", number: "91", name: "啟德", en: "Kai Tak", yes: { AJ3: "A 及 D 出口", AJ8: "", HIn1: "", HJ1: "", HJ2: "", HJ4: "", HJ7: "", MJ1: "", MJ2: "", MJ3: "", MJ5: "", VIn1: "", VIn2: "", VJ1: "", VJ2: "", VJ4: "", VJ5: "", VJ6: "", VJ7: "", VJ8: "" } }, { id: "SUW", number: "92", name: "宋皇臺", en: "Sung Wong Toi", yes: { AJ2: "A及B出口", AJ3: "A,B及D出口", AJ4: "B1出口", AJ8: "", HIn1: "", HJ1: "", HJ2: "", HJ4: "", HJ7: "", MJ1: "", MJ2: "", MJ3: "", MJ5: "", VIn1: "", VIn2: "", VJ1: "", VJ2: "", VJ4: "", VJ5: "", VJ6: "", VJ7: "", VJ8: "" } }, { id: "TKW", number: "93", name: "土瓜灣", en: "To Kwa Wan", yes: { AJ2: "A,C及D出口", AJ3: "A,C及D出口", AJ8: "", HIn1: "", HJ1: "", HJ2: "", HJ4: "", HJ7: "", MJ1: "", MJ2: "", MJ3: "", MJ5: "", VIn1: "", VIn2: "", VJ1: "", VJ2: "", VJ4: "", VJ5: "", VJ6: "", VJ7: "", VJ8: "" } }, { id: "ETS", number: "80", name: "尖東", en: "East Tsim Sha Tsui", yes: { AJ2: "J 出口", AJ3: "K, L4, N1, P1, P2 和 P3 出口", AJ4: "N4 出口", AJ8: "", HIn1: "", HJ1: "", HJ2: "", HJ3: "", HJ4: "", HJ7: "", MJ1: "", MJ2: "", MJ3: "", MJ5: "", VIn1: "", VIn2: "", VJ1: "", VJ2: "", VJ4: "", VJ5: "", VJ6: "", VJ7: "", VJ8: "" } }, { id: "AUS", number: "111", name: "柯士甸", en: "Austin", yes: { AJ2: "A 出口", AJ3: "B、D 和 F 出口", AJ8: "", HIn1: "", HJ1: "", HJ2: "", HJ4: "", HJ7: "", MJ1: "", MJ2: "", MJ3: "", MJ5: "", VIn1: "", VIn2: "", VJ1: "", VJ2: "", VJ4: "", VJ5: "", VJ6: "", VJ7: "", VJ8: "" } }, { id: "NAC", number: "53", name: "南昌", en: "Nam Cheong", yes: { AJ3: "A 和 B 出口", AJ8: "", HIn1: "", HJ1: "", HJ2: "", HJ3: "", HJ4: "", HJ7: "", MJ1: "", MJ2: "", MJ3: "", MJ5: "", VIn1: "", VIn2: "", VJ1: "", VJ2: "", VJ4: "", VJ5: "", VJ6: "", VJ7: "", VJ8: "" } }, { id: "MEF", number: "20", name: "美孚", en: "Mei Foo", yes: { AJ2: "D 出口", AJ3: "D 和 F 出口", AJ5: "C2 出口", AJ8: "", HIn1: "", HJ1: "", HJ2: "", HJ3: "", HJ4: "", HJ6: "", HJ7: "", MJ1: "", MJ2: "", MJ3: "", MJ5: "", MJ6: "", VIn1: "", VIn2: "", VJ1: "", VJ2: "", VJ4: "", VJ5: "", VJ6: "", VJ7: "", VJ8: "" } }, { id: "TWW", number: "114", name: "荃灣西", en: "Tsuen Wan West", yes: { AJ3: "D 出口", AJ8: "", HIn1: "", HJ1: "", HJ2: "", HJ4: "", HJ7: "", MJ1: "", MJ2: "", MJ3: "", MJ5: "", VIn1: "", VIn2: "", VJ1: "", VJ2: "", VJ4: "", VJ5: "", VJ6: "", VJ7: "", VJ8: "" } }, { id: "KSR", number: "115", name: "錦上路", en: "Kam Sheung Road", yes: { AJ1: "B 和 C 出口", AJ2: "A 和 D 出口", AJ8: "", HIn1: "", HJ1: "", HJ2: "", HJ4: "", HJ7: "", MJ1: "", MJ2: "", MJ3: "", MJ5: "", VIn1: "", VIn2: "", VJ1: "", VJ2: "", VJ4: "", VJ5: "", VJ6: "", VJ7: "", VJ8: "" } }, { id: "YUL", number: "116", name: "元朗", en: "Yuen Long", yes: { AJ2: "G2 出口", AJ3: "E 和 G 出口", AJ5: "F 出口", AJ8: "", HIn1: "", HJ1: "", HJ2: "", HJ4: "", HJ7: "", MJ1: "", MJ2: "", MJ3: "", MJ5: "", VIn1: "", VIn2: "", VJ1: "", VJ2: "", VJ4: "", VJ5: "", VJ6: "", VJ7: "", VJ8: "" } }, { id: "LOP", number: "117", name: "朗屏", en: "Long Ping", yes: { AJ2: "B2 出口", AJ3: "A 出口", AJ8: "", HIn1: "", HJ1: "", HJ2: "", HJ4: "", HJ7: "", MJ1: "", MJ2: "", MJ3: "", MJ5: "", VIn1: "", VIn2: "", VJ1: "", VJ2: "", VJ4: "", VJ5: "", VJ6: "", VJ7: "", VJ8: "" } }, { id: "TIS", number: "118", name: "天水圍", en: "Tin Shui Wai", yes: { AJ2: "B 和 D 出口", AJ3: "A 和 D 出口", AJ4: "C 出口", AJ8: "", HIn1: "", HJ1: "", HJ2: "", HJ4: "", HJ7: "", MJ1: "", MJ2: "", MJ3: "", MJ5: "", VIn1: "", VIn2: "", VJ1: "", VJ2: "", VJ4: "", VJ5: "", VJ6: "", VJ7: "", VJ8: "" } }, { id: "SIH", number: "119", name: "兆康", en: "Siu Hong", yes: { AJ1: "A 和 E 出口", AJ2: "F 出口", AJ3: "C3 和 D 出口", AJ8: "", HIn1: "", HJ1: "", HJ2: "", HJ4: "", HJ7: "", MJ1: "", MJ2: "", MJ3: "", MJ5: "", VIn1: "", VIn2: "", VJ1: "", VJ2: "", VJ4: "", VJ5: "", VJ6: "", VJ7: "", VJ8: "" } }, { id: "TUM", number: "120", name: "屯門", en: "Tuen Mun", yes: { AJ2: "C1 和 F1 出口", AJ3: "B 、 C1 、C2 和 F1 出口", AJ8: "", HIn1: "", HJ1: "", HJ2: "", HJ4: "", HJ7: "", MJ1: "", MJ2: "", MJ3: "", MJ5: "", VIn1: "", VIn2: "", VJ1: "", VJ2: "", VJ4: "", VJ5: "", VJ6: "", VJ7: "", VJ8: "" } }, { id: "HOK", number: "39", name: "香港", en: "Hong Kong", yes: { AJ3: "A 和 E、ITCI Drop Off 出口", AJ8: "", HIn1: "", HJ1: "", HJ2: "", HJ4: "", HJ6: "", MJ1: "", MJ2: "", MJ3: "", MJ4: "", MJ6: "", VIn2: "", VJ1: "", VJ2: "", VJ4: "", VJ5: "", VJ6: "", VJ7: "", VJ8: "" } }, { id: "KOW", number: "40", name: "九龍", en: "Kowloon", yes: { AJ1: "A & B, -ITCI drop-off 出口", AJ3: "C 出口", AJ8: "", HIn1: "", HJ1: "", HJ2: "", HJ3: "", HJ6: "", MJ1: "", MJ2: "", MJ3: "", MJ4: "", MJ6: "", VIn1: "", VIn2: "", VJ1: "", VJ2: "", VJ4: "", VJ5: "", VJ6: "", VJ7: "", VJ8: "" } }, { id: "OLY", number: "41", name: "奧運", en: "Olympic", yes: { AJ3: "C 出口", AJ4: "D 出口", AJ8: "", HIn1: "", HJ1: "", HJ2: "", HJ3: "", HJ6: "", MJ1: "", MJ2: "", MJ3: "", MJ6: "", VIn1: "", VIn2: "", VJ1: "", VJ2: "", VJ4: "", VJ5: "", VJ6: "", VJ7: "", VJ8: "" } }, { id: "LAK", number: "21", name: "茘景", en: "Lai King", yes: { AJ3: "B 和 C 出口", AJ8: "", HIn1: "", HJ1: "", HJ2: "", HJ3: "", HJ5: "", MJ1: "", MJ2: "", MJ3: "", MJ5: "", VIn1: "", VIn2: "", VJ1: "", VJ2: "", VJ4: "", VJ5: "", VJ6: "", VJ7: "", VJ8: "" } }, { id: "TSY", number: "42", name: "青衣", en: "Tsing Yi", yes: { AJ3: "C 出口", AJ4: "E 出口經青衣城商場", HIn1: "", HJ1: "", HJ2: "", HJ3: "", HJ6: "", MJ1: "", MJ2: "", MJ3: "", MJ4: "", MJ6: "", VIn2: "", VJ1: "", VJ2: "", VJ4: "", VJ5: "", VJ6: "", VJ7: "", VJ8: "" } }, { id: "TUC", number: "43", name: "東涌", en: "Tung Chung", yes: { AJ1: "C 出口", AJ2: "A、B 和 D 出口", AJ8: "", HIn1: "", HJ1: "", HJ2: "", HJ4: "", MJ1: "", MJ2: "", MJ3: "", MJ6: "", VIn2: "", VJ1: "", VJ2: "", VJ4: "", VJ5: "", VJ6: "", VJ7: "", VJ8: "" } }, { id: "TKO", number: "50", name: "將軍澳", en: "Tseung Kwan O", yes: { AJ1: "A1、B 和 C 出口", AJ8: "", HIn1: "", HJ1: "", HJ2: "", HJ3: "", HJ5: "", MJ1: "", MJ2: "", MJ3: "", MJ6: "", VIn1: "", VIn2: "", VJ1: "", VJ2: "", VJ4: "", VJ5: "", VJ6: "", VJ7: "", VJ8: "" } }, { id: "LHP", number: "57", name: "康城", en: "LOHAS Park", yes: { AJ3: "C 出口", AJ4: "B 出口", AJ8: "", HIn1: "", HJ1: "", HJ2: "", HJ4: "", HJ5: "", MJ1: "", MJ2: "", MJ3: "", MJ6: "", VIn1: "", VIn2: "", VJ1: "", VJ2: "", VJ4: "", VJ5: "", VJ6: "", VJ7: "", VJ8: "" } }, { id: "HAH", number: "51", name: "坑口", en: "Hang Hau", yes: { AJ1: "A 和 B 出口", AJ8: "", HIn1: "", HJ1: "", HJ2: "", HJ3: "", HJ5: "", MJ1: "", MJ2: "", MJ3: "", MJ6: "", VIn1: "", VIn2: "", VJ1: "", VJ2: "", VJ4: "", VJ5: "", VJ6: "", VJ7: "", VJ8: "" } }, { id: "POA", number: "52", name: "寶琳", en: "Po Lam", yes: { AJ2: "C 出口", AJ3: "A 出口", HIn1: "", HJ1: "", HJ2: "", HJ3: "", HJ5: "", MJ1: "", MJ2: "", MJ3: "", MJ6: "", VIn1: "", VIn2: "", VJ1: "", VJ2: "", VJ4: "", VJ5: "", VJ6: "", VJ7: "", VJ8: "" } }, { id: "TST", number: "3", name: "尖沙咀", en: "Tsim Sha Tsui", yes: { AJ3: "A1 出口", AJ4: "H 和 R 出口", AJ8: "", HIn1: "", HJ1: "", HJ2: "", HJ3: "", HJ5: "", MJ1: "", MJ2: "", MJ3: "", MJ4: "", VIn1: "", VIn2: "", VJ1: "", VJ2: "", VJ3: "", VJ4: "", VJ5: "", VJ6: "", VJ7: "" } }, { id: "JOR", number: "4", name: "佐敦", en: "Jordan", yes: { AJ3: "B1 出口", AJ8: "", HIn1: "", HJ1: "", HJ2: "", HJ3: "", HJ5: "", MJ1: "", MJ2: "", MJ3: "", MJ6: "", VIn1: "", VIn2: "", VJ1: "", VJ2: "", VJ4: "", VJ5: "", VJ6: "", VJ7: "", VJ8: "" } }, { id: "SSP", number: "17", name: "深水埗", en: "Sham Shui Po", yes: { AJ3: "B1 出口", AJ5: "A1 出口", AJ8: "", HIn1: "", HJ1: "", HJ2: "", HJ3: "", HJ5: "", MJ1: "", MJ2: "", MJ3: "", MJ6: "", VIn2: "", VJ1: "", VJ2: "", VJ4: "", VJ5: "", VJ6: "", VJ7: "", VJ8: "" } }, { id: "CSW", number: "18", name: "長沙灣", en: "Cheung Sha Wan", yes: { AJ3: "A3 出口", AJ8: "", HIn1: "", HJ1: "", HJ2: "", HJ3: "", HJ5: "", MJ1: "", MJ2: "", MJ3: "", MJ6: "", VIn1: "", VIn2: "", VJ1: "", VJ2: "", VJ4: "", VJ5: "", VJ6: "", VJ7: "", VJ8: "" } }, { id: "LCK", number: "19", name: "茘枝角", en: "Lai Chi Kok", yes: { AJ3: "B2 出口", AJ4: "D3 出口", AJ5: "D1 和 D4 出口", AJ8: "", HIn1: "", HJ1: "", HJ2: "", HJ3: "", HJ5: "", MJ1: "", MJ2: "", MJ3: "", MJ6: "", VIn1: "", VIn2: "", VJ1: "", VJ2: "", VJ4: "", VJ5: "", VJ6: "", VJ7: "", VJ8: "" } }, { id: "KWF", number: "22", name: "葵芳", en: "Kwai Fong", yes: { AJ2: "C 和 D 出口", AJ8: "", HIn1: "", HJ1: "", HJ2: "", HJ3: "", HJ5: "", MJ1: "", MJ2: "", MJ3: "", MJ6: "", VIn1: "", VIn2: "", VJ1: "", VJ2: "", VJ4: "", VJ5: "", VJ6: "", VJ7: "", VJ8: "" } }, { id: "KWH", number: "23", name: "葵興", en: "Kwai Hing", yes: { AJ2: "A、B 和 C 出口", AJ4: "E 出口", AJ8: "", HIn1: "", HJ1: "", HJ2: "", HJ3: "", HJ5: "", MJ1: "", MJ2: "", MJ3: "", MJ6: "", VIn1: "", VIn2: "", VJ1: "", VJ2: "", VJ4: "", VJ5: "", VJ6: "", VJ7: "", VJ8: "" } }, { id: "TWH", number: "24", name: "大窩口", en: "Tai Wo Hau", yes: { AJ3: "B 出口", AJ8: "", HIn1: "", HJ1: "", HJ2: "", HJ3: "", HJ5: "", MJ1: "", MJ2: "", MJ3: "", MJ6: "", VIn1: "", VIn2: "", VJ1: "", VJ2: "", VJ4: "", VJ5: "", VJ6: "", VJ7: "", VJ8: "" } }, { id: "TSW", number: "25", name: "荃灣", en: "Tsuen Wan", yes: { AJ1: "A 和 D 出口", AJ4: "A 和 C 出口", AJ8: "", HIn1: "", HJ1: "", HJ2: "", HJ3: "", HJ5: "", MJ1: "", MJ2: "", MJ3: "", MJ6: "", VIn1: "", VIn2: "", VJ1: "", VJ2: "", VJ4: "", VJ5: "", VJ6: "", VJ7: "", VJ8: "" } }, { id: "OCP", number: "86", name: "海洋公園", en: "Ocean Park", yes: { AJ1: "B出口", AJ3: "A和C出口", AJ8: "", HIn1: "", HJ1: "", HJ2: "", HJ3: "", HJ6: "", MJ1: "", MJ2: "", MJ3: "", MJ5: "", VIn1: "", VIn2: "", VJ1: "", VJ2: "", VJ4: "", VJ5: "", VJ7: "" } }, { id: "WCH", number: "87", name: "黃竹坑", en: "Wong Chuk Hang", yes: { AJ1: "B出口", AJ3: "A2出口", AJ8: "", HIn1: "", HJ1: "", HJ2: "", HJ3: "", HJ6: "", MJ1: "", MJ2: "", MJ3: "", MJ5: "", VIn1: "", VIn2: "", VJ1: "", VJ2: "", VJ4: "", VJ5: "", VJ7: "" } }, { id: "LET", number: "88", name: "利東", en: "Lei Tung", yes: { AJ2: "A1 出口", AJ3: "A2 和 B 出口", AJ8: "", HIn1: "", HJ1: "", HJ2: "", HJ3: "", HJ6: "", MJ1: "", MJ2: "", MJ3: "", MJ5: "", VIn1: "", VIn2: "", VJ1: "", VJ2: "", VJ4: "", VJ5: "", VJ7: "" } }, { id: "SOH", number: "89", name: "海怡半島", en: "South Horizons", yes: { AJ3: "C 出口", AJ8: "", HIn1: "", HJ1: "", HJ2: "", HJ3: "", HJ6: "", MJ1: "", MJ2: "", MJ3: "", MJ5: "", VIn1: "", VIn2: "", VJ1: "", VJ2: "", VJ4: "", VJ5: "", VJ7: "" } }], lines: [{ name: "DRL", direction: "UT", stops: ["DIS", "SUN"] }, { name: "EAL", direction: "LMC-UT", stops: ["ADM", "EXC", "HUH", "MKK", "KOT", "TAW", "SHT", "FOT", "UNI", "TAP", "TWO", "FAN", "SHS", "LMC"] }, { name: "EAL", direction: "UT", stops: ["ADM", "EXC", "HUH", "MKK", "KOT", "TAW", "SHT", "FOT", "UNI", "TAP", "TWO", "FAN", "SHS", "LOW"] }, { name: "ISL", direction: "UT", stops: ["KET", "HKU", "SYP", "SHW", "CEN", "ADM", "WAC", "CAB", "TIH", "FOH", "NOP", "QUB", "TAK", "SWH", "SKW", "HFC", "CHW"] }, { name: "KTL", direction: "UT", stops: ["WHA", "HOM", "YMT", "MOK", "PRE", "SKM", "KOT", "LOF", "WTS", "DIH", "CHH", "KOB", "NTK", "KWT", "LAT", "YAT", "TIK"] }, { name: "TML", direction: "UT", stops: ["WKS", "MOS", "HEO", "TSH", "SHM", "CIO", "STW", "CKT", "TAW", "HIK", "DIH", "KAT", "SUW", "TKW", "HOM", "HUH", "ETS", "AUS", "NAC", "MEF", "TWW", "KSR", "YUL", "LOP", "TIS", "SIH", "TUM"] }, { name: "TCL", direction: "UT", stops: ["HOK", "KOW", "OLY", "NAC", "LAK", "TSY", "SUN", "TUC"] }, { name: "TKL", direction: "TKS-UT", stops: ["TIK", "TKO", "LHP"] }, { name: "TKL", direction: "UT", stops: ["NOP", "QUB", "YAT", "TIK", "TKO", "HAH", "POA"] }, { name: "TWL", direction: "UT", stops: ["CEN", "ADM", "TST", "JOR", "YMT", "MOK", "PRE", "SSP", "CSW", "LCK", "MEF", "LAK", "KWF", "KWH", "TWH", "TSW"] }, { name: "SIL", direction: "UT", stops: ["ADM", "OCP", "WCH", "LET", "SOH"] }] };

// src/core/transit.ts
var profiles = { wheelchair: "轮椅出行", vision: "视力辅助", hearing: "听力辅助" };
var checked = transit_default.checked;
var stations = transit_default.stations;
var byId = new Map(stations.map((s) => [s.id, s]));
var directoryUrl = "https://data.gov.hk/sc-data/dataset/mtr-data-routes-fares-barrier-free-facilities";
var worksUrl = "https://www.mtr.com.hk/ch/customer/services/lift_replacement.html";
var credit = "资料来源及权利归属 · 香港特别行政区政府、香港铁路有限公司、DATA.GOV.HK";
var stationUrl = (s) => "https://www.mtr.com.hk/ch/customer/services/free_search.php?station=" + s.number;
var railNotice = "按公开站序和设施清单预检。换乘动线、班次及电梯运行情况请向站方确认。";
var lines = {
  ISL: { label: "港岛线", color: "#0763bc" },
  TKL: { label: "将军澳线", color: "#8351bf" },
  TWL: { label: "荃湾线", color: "#ce303d" },
  EAL: { label: "东铁线", color: "#087ba9" },
  KTL: { label: "观塘线", color: "#007f50" },
  TCL: { label: "东涌线", color: "#b65300" },
  SIL: { label: "南港岛线", color: "#657800" },
  TML: { label: "屯马线", color: "#974135" },
  DRL: { label: "迪士尼线", color: "#af357b" }
};
var simplified = {
  "覽": "览",
  "館": "馆",
  "機": "机",
  "場": "场",
  "龍": "龙",
  "羅": "罗",
  "嶺": "岭",
  "學": "学",
  "圍": "围",
  "東": "东",
  "紅": "红",
  "會": "会",
  "鐘": "钟",
  "馬": "马",
  "灣": "湾",
  "鰂": "鲗",
  "魚": "鱼",
  "銅": "铜",
  "鑼": "锣",
  "環": "环",
  "營": "营",
  "盤": "盘",
  "堅": "坚",
  "調": "调",
  "藍": "蓝",
  "觀": "观",
  "頭": "头",
  "鑽": "钻",
  "黃": "黄",
  "樂": "乐",
  "烏": "乌",
  "恆": "恒",
  "門": "门",
  "車": "车",
  "廟": "庙",
  "顯": "显",
  "徑": "径",
  "啟": "启",
  "臺": "台",
  "錦": "锦",
  "茘": "荔",
  "奧": "奥",
  "運": "运",
  "寶": "宝",
  "將": "将",
  "軍": "军",
  "窩": "窝",
  "興": "兴",
  "長": "长",
  "園": "园",
  "島": "岛",
  "廳": "厅",
  "層": "层",
  "閘": "闸",
  "區": "区",
  "廣": "广",
  "與": "与",
  "離": "离",
  "內": "内",
  "號": "号",
  "鐵": "铁",
  "線": "线",
  "綫": "线",
  "電": "电",
  "廁": "厕",
  "間": "间",
  "輪": "轮",
  "椅": "椅",
  "礙": "碍",
  "設": "设",
  "導": "导",
  "輔": "辅",
  "視": "视",
  "聽": "听",
  "覺": "觉",
  "點": "点",
  "圖": "图",
  "櫃": "柜",
  "檯": "台",
  "對": "对",
  "應": "应",
  "達": "达",
  "轉": "转",
  "換": "换",
  "從": "从",
  "幫": "帮",
  "燈": "灯",
  "隧": "隧",
  "務": "务",
  "員": "员",
  // Common passenger and facility terms in the Hong Kong inventory. Scope
  // is deliberately limited to transport vocabulary, not general translation.
  "發": "发",
  "聲": "声",
  "備": "备",
  "動": "动",
  "無": "无",
  "衛": "卫",
  "衞": "卫",
  "檢": "检",
  "問": "问",
  "請": "请",
  "筆": "笔",
  "談": "谈",
  "麼": "么",
  "這": "这",
  "裡": "里",
  "裏": "里",
  "嗎": "吗",
  "經": "经",
  "過": "过",
  "費": "费",
  "購": "购",
  "買": "买",
  "還": "还",
  "沒": "没",
  "進": "进",
  "後": "后",
  "當": "当",
  "時": "时",
  "現": "现",
  "暫": "暂",
  "闊": "阔",
  "寬": "宽",
  "該": "该",
  "聯": "联",
  "緊": "紧",
  "職": "职",
  "並": "并",
  "護": "护",
  "驗": "验",
  "預": "预",
  "開": "开",
  "關": "关",
  "閉": "闭",
  "觸": "触",
  "佈": "布",
  "識": "识",
  "別": "别",
  "順": "顺",
  "屬": "属",
  "專": "专",
  "螢": "荧",
  "資": "资",
  "訊": "讯",
  "迴": "回",
  "摺": "折",
  "攜": "携",
  "邊": "边",
  "語": "语",
  "寫": "写",
  "壞": "坏",
  "確": "确",
  "認": "认",
  "趕": "赶",
  "響": "响",
  "狀": "状",
  "態": "态",
  "繞": "绕",
  "選": "选"
};
var zh = (s) => Array.from(s, (c) => simplified[c] ?? c).join("");
var nameOf = (id) => zh(byId.get(id)?.name ?? "");
var labels = {
  AJ1: "同层出入口",
  AJ2: "坡道",
  AJ3: "闸外电梯",
  AJ4: "闸外电梯（非港铁管理）",
  AJ5: "轮椅升降台",
  AJ6: "轮椅辅助车",
  AJ7: "轮椅升降台（非港铁管理）",
  AJ8: "付费区电梯",
  AJ9: "垂直升降台",
  MJ1: "宽闸机",
  MJ2: "便携或活动折板",
  MJ3: "多用途空间",
  MJ4: "无障碍洗手间（闸外）",
  MJ5: "无障碍洗手间（付费区）",
  MJ6: "无障碍洗手间（员工专用区，需联系站员）",
  MJ7: "无障碍接驳服务（到站后联系站员安排）",
  MJ8: "电动轮椅充电插座",
  VJ1: "引导径（盲道）",
  VJ2: "扶梯发声提示",
  VJ3: "站台黄色凸条",
  VJ4: "发声器",
  VJ5: "点字板",
  VJ6: "高对比扶手",
  VJ7: "蜂鸣声",
  VJ8: "高对比栏障",
  VIn1: "触觉车站布置图",
  VIn2: "改装障碍物",
  HJ1: "感应环回系统",
  HJ2: "乘客资讯显示系统",
  HJ3: "闪灯路线图",
  HJ4: "动感行车路线图",
  HJ5: "列车上的资讯",
  HJ6: "液晶显示资讯台",
  HJ7: "车厢电视屏幕",
  HIn1: "咨询卡",
  HJ8: "列车上的资讯"
};
var groups = {
  wheelchair: ["AJ3", "AJ4", "AJ8", "AJ1", "AJ2", "AJ5", "AJ6", "AJ7", "AJ9", "MJ1", "MJ2", "MJ3", "MJ4", "MJ5", "MJ6", "MJ7", "MJ8"],
  vision: ["VJ1", "VIn1", "VJ5", "VJ3", "VJ2", "VJ4", "VJ6", "VJ7", "VJ8", "VIn2"],
  hearing: ["HJ1", "HIn1", "HJ2", "HJ3", "HJ4", "HJ5", "HJ6", "HJ7", "HJ8"]
};
var lookup = (text) => {
  const query = zh(text.trim().replace(/站$/, "")).toLowerCase();
  return stations.filter((s) => [nameOf(s.id), s.en, s.id].some((n) => n.toLowerCase().includes(query)));
};
function matches(text) {
  const q = zh(text.normalize("NFKC")).toLowerCase();
  const hits = stations.flatMap(({ id, en }) => {
    const code = new RegExp("(?:^|[^a-z0-9])(" + id + ")(?![a-z0-9])", "ig");
    const positions = [nameOf(id), en.toLowerCase()].flatMap((n) => {
      const at = /[a-z]/.test(n) ? q.search(new RegExp("\\b" + n + "\\b")) : q.indexOf(n);
      return at >= 0 ? [{ id, at, size: n.length }] : [];
    });
    const m = code.exec(q);
    if (m) positions.push({ id, at: m.index + m[0].length - id.length, size: id.length });
    return positions;
  });
  return hits.filter((h) => !hits.some((t) => t.at <= h.at && t.at + t.size >= h.at + h.size && t.size > h.size)).sort((a, b) => a.at - b.at).map((h) => h.id).filter((id, i, arr) => arr.indexOf(id) === i);
}
var works = [
  { station: "YAT", scope: "B2 出入口至地面电梯", start: "2026-06-22", expected: "2027 年第一季度", keys: ["AJ3"], phone: "2927 3110" },
  { station: "DIS", scope: "大堂至站台电梯", start: "2026-07-27", expected: "2027 年第一季度", keys: ["AJ8"], phone: "2983 6809" }
];
var workAt = (id) => works.find((w) => w.station === id);
function facility(s, key) {
  const info = s.yes[key];
  if (typeof info !== "string" || !Object.hasOwn(labels, key)) return null;
  const text = [labels[key], zh(info)].filter(Boolean).join(" · ");
  return {
    id: s.id + "-" + key,
    key,
    text,
    raw: transit_default.labels[key],
    info,
    warning: workAt(s.id)?.keys.includes(key) ?? false
  };
}
var graph = new Map(stations.map((s) => [s.id, []]));
for (const [route, { stops }] of transit_default.lines.entries()) {
  stops.forEach((from, i) => {
    if (i > 0) graph.get(from).push({ to: stops[i - 1], route, terminus: stops[0] });
    if (i < stops.length - 1) graph.get(from).push({ to: stops[i + 1], route, terminus: stops[stops.length - 1] });
  });
}
var stationLines = (id) => [...new Set((graph.get(id) ?? []).map((a) => transit_default.lines[a.route].name))];
function planRail(input, avoidTransfer = input.avoidTransfer) {
  const { from, to, prefer } = input;
  if (!graph.has(from) || !graph.has(to)) return null;
  const frontier = [{ id: from, route: -1, cost: 0, chain: [] }];
  const settled = /* @__PURE__ */ new Set();
  while (frontier.length) {
    frontier.sort((a, b) => b.cost - a.cost);
    const cur = frontier.pop();
    const key = cur.id + "." + cur.route;
    if (settled.has(key)) continue;
    settled.add(key);
    if (cur.id === to) {
      const segments = [];
      let lastRoute = -1, id = from;
      for (const hop of cur.chain) {
        if (hop.route !== lastRoute) {
          segments.push({ line: transit_default.lines[hop.route].name, direction: hop.terminus, stops: [id] });
          lastRoute = hop.route;
        }
        segments[segments.length - 1].stops.push(hop.to);
        id = hop.to;
      }
      const visits = [from, ...segments.map((s) => s.stops[s.stops.length - 1])];
      return {
        segments,
        count: cur.chain.length,
        visits,
        transfers: Math.max(0, segments.length - 1),
        notices: works.filter((w) => visits.includes(w.station))
      };
    }
    for (const hop of graph.get(cur.id)) {
      const change = cur.route !== -1 && hop.route !== cur.route;
      if (change && cur.id === avoidTransfer) continue;
      if (settled.has(hop.to + "." + hop.route)) continue;
      const cost = cur.cost + (prefer === "transfers" ? 1 : 1e3) + (change ? prefer === "transfers" ? 1e3 : 1 : 0);
      frontier.push({ id: hop.to, route: hop.route, cost, chain: [...cur.chain, hop] });
    }
  }
  return null;
}
function transferNames(t) {
  return t.visits.slice(1, -1).map(nameOf).join("、") || "无需换乘";
}
function passNote(trip, id) {
  const passes = trip.segments.flatMap((s) => s.stops.slice(1)).filter((s) => s === id).length;
  return passes ? "列车仍经过" + nameOf(id) + (passes > 1 ? " " + passes + " 次，可能需要折返，请核实乘车安排" : "，无需在此换乘") + "。" : "本次站序不经过" + nameOf(id) + "。";
}
function transferOptions(input) {
  const base = { ...input, avoidTransfer: void 0 };
  const original = planRail(base);
  return original.visits.slice(1, -1).map((id) => {
    const rail = { ...base, avoidTransfer: id };
    const trip = planRail(rail);
    const delta = (n, unit) => n === 0 ? unit + "不变" : (n > 0 ? "增加" : "减少") + Math.abs(n) + (unit === "站数" ? " 站" : " 次换乘");
    const change = trip ? delta(trip.count - original.count, "站数") + "，" + delta(trip.transfers - original.transfers, "换乘次数") + "。" + passNote(trip, id) : "现有站序未找到其他换乘方案。请先联系站员确认无障碍换乘或其他交通安排。";
    return { id, rail, trip, original, change };
  });
}
function requestCard(input, trip) {
  const needs2 = { wheelchair: "我使用轮椅，请帮我确认无台阶的进出站路线、电梯运行情况和上车折板。", vision: "我需要视力辅助，请引导我前往站台并提示换乘位置。", hearing: "我需要听力辅助，请用文字或手势告诉我乘车方向和换乘安排。" };
  return [
    "您好！" + needs2[input.profile],
    input.from === input.to ? "我正在查询" + nameOf(input.from) + "站。" : "我想从" + nameOf(input.from) + "站到" + nameOf(input.to) + "站。",
    input.avoidTransfer ? "我不方便在" + nameOf(input.avoidTransfer) + "换乘。" + passNote(trip, input.avoidTransfer) : "",
    trip.transfers ? "预检建议在" + transferNames(trip) + "换乘，请帮我核实。" : "",
    ...trip.notices.map((w) => nameOf(w.station) + "站的" + w.scope + "有工程公告，请问现在可用吗？如不可用，请帮我安排替代方式。"),
    "谢谢！"
  ].filter(Boolean).join("\n");
}

// src/core/walk.ts
var import_route_network = __toESM(require_route_network());
var { nodes, edges, destinations } = import_route_network.default;
var defaultWalk = { origin: "west", destination: "mall", width: 100, closed: [], avoidRamp: false };
var point = (id) => nodes.find((n) => n.id === id);
var edge = (id) => edges.find((e) => e.id === id);
var walkName = (id) => destinations.find((d) => d.id === id)?.name || point(id)?.label || "";
var walkNotice = "虚构云桥街区演练，宽度和距离均为示例，不用于实地导航。";
function validWalk(input) {
  return !!input && !!point(input.origin) && !!point(input.destination) && Number.isInteger(input.width) && input.width >= 60 && input.width <= 200 && typeof input.avoidRamp === "boolean" && Array.isArray(input.closed) && new Set(input.closed).size === input.closed.length && input.closed.length <= edges.length && input.closed.every((id) => edge(id)?.known && edge(id)?.kind !== "stairs");
}
function limit(e, input) {
  if (!e.known || e.width === null) return "通行条件待核实";
  if (e.kind === "stairs") return "含台阶";
  if (input.closed.includes(e.id)) return e.kind === "lift" ? "模拟停运" : "模拟封闭";
  if (input.avoidRamp && e.kind === "ramp") return "已选择避开坡道";
  if (e.width < input.width) return "净宽仅 " + e.width + " 厘米";
  return "";
}
function planWalk(input) {
  if (!validWalk(input)) throw new RangeError("无效的演练条件");
  const passable = [];
  const blocked = [];
  for (const e of edges) {
    const reason = limit(e, input);
    if (reason) blocked.push({ edge: e, reason });
    else passable.push(e, { ...e, from: e.to, to: e.from });
  }
  const seen = /* @__PURE__ */ new Set();
  const prev = /* @__PURE__ */ new Map();
  const distance = /* @__PURE__ */ new Map([[input.origin, 0]]);
  for (; ; ) {
    let current;
    let best = Infinity;
    for (const [id, d] of distance) if (!seen.has(id) && d < best) {
      best = d;
      current = id;
    }
    if (!current) break;
    seen.add(current);
    for (const e of passable) {
      if (e.from !== current || seen.has(e.to)) continue;
      const next = best + e.distance;
      if (next < (distance.get(e.to) ?? Infinity)) {
        distance.set(e.to, next);
        prev.set(e.to, e);
      }
    }
  }
  const possible = seen.has(input.destination);
  const steps = [];
  if (possible) {
    let cursor = input.destination;
    while (cursor !== input.origin) {
      const e = prev.get(cursor);
      steps.unshift(e);
      cursor = e.from;
    }
  }
  return {
    possible,
    distance: distance.get(input.destination) ?? null,
    steps,
    blocked,
    minWidth: steps.length ? Math.min(...steps.map((e) => e.width)) : null,
    frontier: blocked.filter(({ edge: e }) => seen.has(e.from) !== seen.has(e.to)).map(({ edge: e }) => e.id)
  };
}
function alternatives(input, trip = planWalk(input)) {
  return trip.steps.map((e) => {
    const changed = { ...input, closed: [...input.closed, e.id] };
    const other = planWalk(changed);
    return { edge: e, changed, trip: other, delta: other.possible ? other.distance - trip.distance : null };
  });
}
function instruction(e) {
  const dir = e.kind === "lift" ? "使用" : e.kind === "crossing" ? "经" : "沿";
  return dir + e.label + "，约 " + e.distance + " 米，到达" + point(e.to)?.label + "。";
}

// src/core/kunming.ts
var kmService = {
  booking: "https://www.kunming.cn/news/c/2023-06-20/13721952.shtml",
  guide: "https://yn.yunnan.cn/system/2024/05/17/033058960.shtml",
  operator: "https://m.weibo.cn/2/detail/5377475842677341",
  number: "0871-96596",
  checked: "2026-12-19"
};
var options = ["确认无台阶出入口及电梯", "协助过闸和换乘", "上下车使用渡板", "引导至站台及出站口", "文字提示到站和换乘"];
function initialAssistance(profile, request = "") {
  const parts = request.match(/从([\u4e00-\u9fff]{1,14}?站?)(?:出发)?(?:到|去|前往)([\u4e00-\u9fff]{1,14}?站)(?:[，。！？,.!?\s]|$)/);
  const needs2 = new Set(profile === "wheelchair" ? [0, 2] : profile === "vision" ? [1, 3] : [4]);
  if (/换乘|过闸|转线/.test(request)) needs2.add(1);
  if (/电梯|直梯|坡道/.test(request)) needs2.add(0);
  if (/渡板|折板|轮椅/.test(request)) needs2.add(2);
  if (/引路|引导|盲道/.test(request)) needs2.add(3);
  if (/听障|听不|文字/.test(request)) needs2.add(4);
  return { from: parts?.[1] ?? "", to: parts?.[2] ?? "", needs: [...needs2], time: "" };
}
function assistanceText(info) {
  const { from, to, time, needs: needs2 } = info;
  const place = from.trim() && to.trim() ? "从" + from.trim() + "前往" + to.trim() : from.trim() ? "从" + from.trim() + "出发" : to.trim() ? "前往" + to.trim() : "乘坐昆明地铁";
  const when = time ? "在 " + time.replace("T", " ") + " " : "";
  return "您好！我计划" + when + place + "。\n" + (needs2.length ? "希望得到以下协助\n" + needs2.map((i) => "· " + options[i]).join("\n") + "\n" : "") + "请问可以在哪里与站员会合？如果电梯停用，有替代通道吗？谢谢！";
}

// src/core/retrieval.ts
var descriptors = {
  AJ1: "地面入口 平进平出 街道同层 平层入口",
  AJ2: "轮椅斜坡 斜道 缓坡 坡道",
  AJ3: "直梯 街道升降机 垂直电梯 进站前",
  AJ4: "外部单位管理 非港铁电梯 出入口",
  AJ5: "轮椅平台 楼梯升降 上下楼平台",
  AJ8: "付费区电梯 站厅到月台 升降机 直梯",
  MJ1: "宽闸 检票通道 检票机 通道太窄 过闸 闸口 推车检票",
  MJ2: "渡板 搭板 踏板 板子 板桥 跨越车门空隙 轮椅进车厢 候车月台间隙",
  MJ3: "轮椅停放 车内空间 车厢位置 多用途区域",
  MJ4: "如厕 解手 方便一下 洗手间 卫生间 进闸前 厕所",
  MJ5: "如厕 解手 方便一下 洗手间 卫生间 付费区 厕所",
  MJ6: "如厕 解手 方便一下 洗手间 卫生间 员工区 厕所",
  MJ8: "补电 电池 电源 充电 插头 接电 续航 电量",
  VJ1: "触感铺装 地面凸起 盲文砖 引路线 导向砖 触感条纹 寻路杖",
  VJ2: "扶梯 有声提示 方向提示音 语音提示",
  VJ3: "月台边缘 黄色警戒线 警示凸条",
  VJ4: "声响提示 提示音 语音提示 蜂鸣 声音方向",
  VJ5: "凸字牌 盲文 标识牌 手摸文字",
  VIn1: "触摸地图 触感地图 平面图 手指摸读 立体地图 凸字地图 车站布局图",
  HJ1: "听觉辅助 人工耳蜗 感应环路 磁感应 助听器 环回 线圈",
  HJ2: "电子屏 屏幕 屏显 文字通知 文字消息 到站字幕 视觉信息 电子公告 看文字",
  HJ3: "闪烁提示 线路指示灯 发光线路图",
  HJ6: "液晶屏 电子信息台 车站资讯台",
  HIn1: "纸笔 书写交流 咨询卡 笔谈 沟通卡"
};
var category = {
  AJ1: "entrance",
  AJ2: "ramp",
  AJ3: "lift",
  AJ4: "lift",
  AJ5: "lift",
  AJ8: "lift",
  MJ1: "gate",
  MJ2: "boarding",
  MJ3: "space",
  MJ4: "toilet",
  MJ5: "toilet",
  MJ6: "toilet",
  MJ8: "charge",
  VJ1: "vision",
  VJ2: "vision",
  VJ3: "vision",
  VJ4: "vision",
  VJ5: "vision",
  VIn1: "vision",
  HJ1: "hearing",
  HJ2: "display",
  HJ3: "hearing",
  HJ6: "display",
  HIn1: "hearing"
};
function grams(text) {
  const out = /* @__PURE__ */ new Map();
  for (const word of zh(text).match(/[\u4e00-\u9fff]{2,}/g) ?? []) {
    for (let i = 0; i < word.length - 1; i++) {
      const key = word.slice(i, i + 2);
      out.set(key, (out.get(key) || 0) + 1);
    }
  }
  return out;
}
var frequency = /* @__PURE__ */ new Map();
var index = Object.keys(labels).map((key) => {
  const terms = grams(labels[key] + " " + (descriptors[key] || ""));
  for (const term of terms.keys()) frequency.set(term, (frequency.get(term) || 0) + 1);
  return { key, terms, length: [...terms.values()].reduce((a, b) => a + b, 0) };
});
var average = index.reduce((n, r) => n + r.length, 0) / index.length;
function catalogSearch(text) {
  const question = grams(zh(text).replace(/检票口[内外]|港铁|香港|车站|地铁|轮椅|付费区|出站|闸外|闸内|电动|进站|进闸|出入口|站台|月台|无障碍|升降机|管理|需要|帮助|协助|信息|通道|车厢|联系站员|设备|设施|服务|线路/g, " "));
  const k1 = 1.2, b = 0.75;
  const ranked = index.map(({ key, terms, length }) => {
    let score = 0;
    for (const word of question.keys()) {
      const count = terms.get(word);
      if (!count) continue;
      const df = frequency.get(word);
      const idf = Math.log(1 + (index.length - df + 0.5) / (df + 0.5));
      score += idf * count * (k1 + 1) / (count + k1 * (1 - b + b * length / average));
    }
    return { key, score, topic: category[key] };
  }).filter((r) => r.score > 0).sort((a, b2) => b2.score - a.score);
  const best = ranked[0];
  const other = ranked.find((r) => r.topic !== best?.topic);
  const topic = best?.topic && best.score >= 1.75 && (!other || best.score >= other.score * 1.2) ? best.topic : void 0;
  return { topic, scores: new Map(ranked.map((r) => [r.key, r.score])) };
}

// src/core/guide.ts
var topics = {
  lift: ["AJ3", "AJ4", "AJ8", "AJ5", "AJ7", "AJ9"],
  entrance: ["AJ1", "AJ2", "AJ3", "AJ4", "AJ5", "AJ7", "AJ6"],
  toilet: ["MJ4", "MJ5", "MJ6"],
  ramp: ["AJ2"],
  wheelchair: ["MJ1", "MJ2", "MJ3", "MJ7", "MJ8"],
  charge: ["MJ8"],
  gate: ["MJ1"],
  boarding: ["MJ2", "MJ7"],
  vision: groups.vision,
  hearing: groups.hearing,
  display: ["HJ2", "HJ6", "HJ5", "HJ7"],
  space: ["MJ3"]
};
var topicPatterns = {
  toilet: /洗手|卫生间|如厕|厕所|解手|去方便|方便一下|洗漱|\bwc\b/i,
  charge: /充电|没电|电量|插座|续航/,
  boarding: /折板|渡板|接驳|上车|站台缝|踏板|搭板|上落车|(?:板|搭).{0,8}车厢|车厢.{0,10}(?:板|间隙|空隙)/,
  gate: /闸机(?![内外])|闸口(?![内外])|怎么过闸|宽闸|阔闸/,
  display: /屏幕|显示屏|屏显|荧幕|乘客资讯显示|文字.{0,8}(?:通知|消息|资讯|公告)/,
  lift: /电梯|升降|直梯|垂直|lift\b|elevator/i,
  ramp: /坡道|斜道|斜坡|斜面|缓坡|斜路/,
  entrance: /出入口|哪个口|哪个出口|入口|出口|进站|出站|哪边进|哪儿进|[a-z]\d{0,2}\s*号?口/i,
  vision: /视力|视障|盲道|盲人|引导径|看不[清见]|点字|凸字|触[摸觉]|低视|摸读|白手杖/,
  hearing: /听力|听障|听不[清见到懂]|字幕|助听|耳聋|手语|显示屏|无声|文字提[醒示]|文字沟通/
};
var needs = (text, prior, hint) => {
  if (topicPatterns.hearing.test(text)) return "hearing";
  if (topicPatterns.vision.test(text)) return "vision";
  if (/轮椅|行动不便/.test(text)) return "wheelchair";
  return hint?.profile && Object.hasOwn(profiles, hint.profile) ? hint.profile : prior;
};
function validateState(s) {
  return s && (s.view === "rail" || s.view === "walk") && !!s.rail && byId.has(s.rail.from) && byId.has(s.rail.to) && ["transfers", "stops"].includes(s.rail.prefer) && Object.hasOwn(profiles, s.rail.profile) && validWalk(s.walk) && (s.rail.avoidTransfer === void 0 || byId.has(s.rail.avoidTransfer) && ![s.rail.from, s.rail.to].includes(s.rail.avoidTransfer) && !!planRail(s.rail));
}
function identify(text) {
  return matches(text).filter((id) => {
    if (id === "HOK" && /香港(?!站)(?:港铁|地铁|的|地区|[，、]|中环|油塘|金钟|九龙)/.test(zh(text))) return false;
    if (id === "UNI" && !/(?:^|[\s，。到往去从在和查])大学(?:站|$|去|到)/.test(zh(text)) && !/\bUNI\b|\buniversity\b/i.test(text)) return false;
    return true;
  });
}
function findTopics(text) {
  const q = zh(text);
  if (escalator.test(q) && sound.test(q)) return ["vision"];
  return Object.keys(topicPatterns).filter((key) => topicPatterns[key].test(q));
}
var escalator = /扶手电梯|自动扶梯|手扶梯|自动梯|扶梯/;
var sound = /发声|声响|声音|有声|语音/;
var topicTitle = { lift: "升降设施", entrance: "出入口", toilet: "无障碍洗手间", ramp: "坡道", wheelchair: "轮椅设施", charge: "充电", gate: "宽闸机", boarding: "上车辅助", display: "文字显示", space: "多用途空间", hearing: "听力辅助", vision: "视力辅助" };
function strategy(text, semantic = []) {
  const rule = findTopics(text);
  const catalog = catalogSearch(text);
  const hints = semantic.filter((t) => Object.hasOwn(topics, t));
  const source = rule.length ? "明确用词" : catalog.topic ? "设施目录匹配" : hints.length ? "模型提取" : "出行偏好";
  let allowed = rule.length ? rule : catalog.topic ? [catalog.topic] : hints;
  if (allowed.includes("toilet") && !/和|还有|以及|同时|分别|、/.test(text)) allowed = ["toilet"];
  if (allowed.includes("display") && !/助听器|听力辅助/.test(text)) allowed = ["display"];
  if (allowed.includes("entrance") && allowed.length > 1 && !/和|还有|以及|同时|分别|、|或/.test(text)) {
    allowed = allowed.filter((t) => t !== "entrance");
  }
  return { source, allowed, scores: catalog.scores };
}
function unknownStation(text, ids) {
  const scrubbed = text.replace(/地铁站/g, "站").replace(/换乘站|出发站|进站|出站|本站|该站|站台|车站|这一站|这个站|[上下]一站|下个站|哪个站|哪一站|终点站|起点站|报站|到站|站员|站厅|经停站|有几站|多少站|几站|各站|站点|别的站|其他站|别站|另一站|换个站|换一站|其他车站|整站|封站|当前站/g, " ");
  const words = scrubbed.match(/[\u4e00-\u9fff]{1,24}?站/g) ?? [];
  if (words.some((word) => !ids.some((id) => word.endsWith(nameOf(id) + "站")))) return true;
  if (ids.some((id) => new RegExp(nameOf(id) + "(?:新区|大道|花园|新城|公园|工业园|城|村|路|广场|大学)").test(text))) return true;
  if (ids.length === 1) {
    const name = nameOf(ids[0]);
    const tail = text.split(name).at(-1) ?? "";
    if (/^(?:地铁)?站?(?:到|前往|去|→|->)(?!站|达|目的地|终点|起点|换乘站|哪|哪里|上车|找|洗手间|厕所|卫生间|如厕|解手|上厕所|月台|站台)[\u4e00-\u9fff]{2}/.test(tail)) return true;
  }
  return false;
}
function zoneOf(q, suggested = "any") {
  const free = /(?:不(?:必|用|需要|想|打算|能|可以)?|无(?:需|须)|免|还没(?:有)?|没(?:有)?|未|尚未|无需再|无须再|唔使|唔想|未有)(?:先|再|去|办理)?(?:购票|买票|刷卡|刷码|付费|付钱|进闸|入闸|过闸|进站|买车票|拍卡)|闸外|闸机外|进闸前|入闸前|过闸前|进站前|拍卡前|闸前|付费区外|非付费区|出闸后|unpaid/i.test(q);
  const paid = /闸内|闸机内|站台|月台|过闸后|入闸后|拍卡后|进闸后|进站后|已(?:经)?(?:过闸|进闸|入闸|刷卡|拍卡|付费|进站)|已付车费|付过车费|闸后|\bpaid\b/i.test(q);
  if (free && paid) return "any";
  if (/检票口外|检票前|闸口外|闸门外/.test(q)) return "outside";
  if (/检票口内|检票后|闸口内|闸门内/.test(q)) return "inside";
  if (free) return "outside";
  if (paid || /付费区/.test(q)) return "inside";
  return suggested;
}
function exitCodes(q) {
  const matches2 = q.matchAll(/(?:^|[^a-z0-9])([a-z]\d{1,2}(?![a-z0-9])|[a-z](?=\s*(?:出入口|出口|入口|口|号口)))/gi);
  return [...new Set(Array.from(matches2, (m) => m[1].toUpperCase()))];
}
function retrieve(id, text, profile, semantic = [], k = 4, suggested = "any") {
  const station = byId.get(id);
  if (!station) return [];
  const q = zh(text);
  const { allowed, scores } = strategy(q, semantic);
  let wanted = allowed.length ? [...new Set(allowed.flatMap((t) => topics[t]))] : groups[profile];
  const zone = zoneOf(q, suggested);
  const outside = zone === "outside";
  if (zone !== "any") {
    wanted = wanted.filter((key) => !["MJ4", "MJ5", "MJ6"].includes(key) || key === (outside ? "MJ4" : "MJ5"));
    wanted = wanted.filter((key) => !["AJ3", "AJ4", "AJ8"].includes(key) || (outside ? key !== "AJ8" : key === "AJ8"));
  }
  if (allowed.includes("lift") && /直梯|电梯|升降机|\blift\b|\belevator\b/i.test(q) && !/升降台/.test(q)) {
    wanted = wanted.filter((key) => !["AJ5", "AJ7", "AJ9"].includes(key));
  }
  if (escalator.test(q)) wanted = sound.test(q) ? ["VJ2"] : [];
  const gates = exitCodes(q);
  if (gates.length) {
    wanted = wanted.filter((key) => {
      const listed = station.yes[key]?.toUpperCase().match(/[A-Z]\d*/g) ?? [];
      return key.startsWith("AJ") && gates.every((gate) => listed.includes(gate));
    });
  }
  const result = [];
  const work = workAt(id);
  if (work) result.push({
    id: id + "-WORK",
    label: nameOf(id) + "站 · 工程公告",
    warning: true,
    url: worksUrl,
    checked,
    text: work.scope + "有停用工程公告，计划自 " + work.start + " 至 " + work.expected + "，时间可能调整，请先问站员。"
  });
  const ranked = wanted.map((key, index2) => {
    const fact = facility(station, key);
    if (!fact) return null;
    const words = zh(labels[key]).replace(/[（）]/g, "");
    let score = 100 - index2 + 4 * (scores.get(key) ?? 0);
    for (let i = 0; i < words.length - 1; i++) if (q.includes(words.slice(i, i + 2))) score += 8;
    if (/付费区|站台|闸内|月台/.test(q) && ["AJ8", "MJ5"].includes(key)) score += 50;
    if (/闸外|还没(进站|买票)|没过闸/.test(q) && ["AJ3", "AJ4", "MJ4"].includes(key)) score += 50;
    if (fact.info && q.match(/[a-z]\d+/i)?.some((c) => fact.info.includes(c.toUpperCase()))) score += 60;
    return { score, proof: { id: fact.id, label: nameOf(id) + "站 · " + key, text: fact.text, url: stationUrl(station), checked, warning: fact.warning } };
  }).filter((v) => v !== null).sort((a, b) => b.score - a.score);
  return result.concat(ranked.slice(0, k).map((v) => v.proof));
}
function clarify(detail, view = "rail") {
  return { title: "还需要确认一下", task: "clarify", detail, clarification: true, sources: [], notice: view === "rail" ? railNotice : walkNotice };
}
var lineProof = { id: "MTR-LINES", text: "线路和车站的公开站序，未计班次和换乘步行。", label: "港铁 · 线路及车站", url: directoryUrl, checked };
function compareTransfer(q, ids) {
  if (q.view !== "rail") return clarify("请先选择一段港铁行程，再比较换乘站。");
  const original = planRail(q.rail);
  if (!original.transfers) return clarify("当前行程无需换乘，请核对起点和终点。");
  if (q.rail.avoidTransfer) return clarify("已设置不在" + nameOf(q.rail.avoidTransfer) + "换乘。一次只比较一个换乘限制，请在行程面板确认是否解除原限制。");
  const options2 = transferOptions(q.rail);
  const option = ids.length === 1 ? options2.find((x) => x.id === ids[0]) : ids.length === 0 && options2.length === 1 ? options2[0] : void 0;
  if (!option) return clarify("请在当前行程的换乘站中指定一站（" + transferNames(original) + "），例如“不在" + nameOf(options2[0].id) + "换乘”。");
  const { id, rail, trip, change } = option;
  const title = "不在" + nameOf(id) + "换乘";
  if (!trip) return {
    task: "compare_transfer",
    title: title + " · 未找到备选",
    detail: change,
    notice: railNotice,
    sources: [lineProof],
    focus: id
  };
  const transfers = trip.visits.slice(1, -1);
  const facilityKeys = rail.profile === "wheelchair" ? ["lift", "boarding"] : [rail.profile];
  const sources = trip.visits.flatMap((stop) => retrieve(stop, "", rail.profile, facilityKeys, 2));
  const details = transfers.map((stop) => {
    const keys = rail.profile === "wheelchair" ? ["AJ8", "MJ2"] : groups[rail.profile];
    const fact = keys.map((key) => facility(byId.get(stop), key)).find(Boolean);
    if (fact && !sources.some((s) => s.id === fact.id)) sources.push({
      id: fact.id,
      label: nameOf(stop) + "站 · " + fact.key,
      url: stationUrl(byId.get(stop)),
      text: fact.text,
      warning: fact.warning,
      checked
    });
    return nameOf(stop) + "站" + (fact ? "有" + fact.text + "记录" : "未查到对应的换乘设施记录") + "，请向站员核实换乘通道。";
  });
  const warnings = sources.filter((s) => s.id.endsWith("-WORK")).map((s) => s.label + "，" + s.text);
  const detail = ["改在" + transferNames(trip) + "换乘，经过 " + trip.count + " 站，换乘 " + trip.transfers + " 次。", change, ...details, ...warnings].join("");
  return {
    task: "compare_transfer",
    title,
    detail,
    sources: [...sources, lineProof],
    notice: railNotice,
    next: { view: "rail", rail, walk: q.walk },
    focus: transfers[0] || rail.to
  };
}
function simulate(q, text) {
  const walk = { ...q.walk, closed: [...q.walk.closed] };
  const width = text.match(/(?:净宽|通道宽|至少|宽度|宽)\s*(?:不低于|需要|为|要|大于|是|有|达到|降到|改为|调低至|最少|至少)?\s*(\d+(?:\.\d+)?)\s*(厘米|公分|cm|米|m)?/i) ?? text.match(/(\d+(?:\.\d+)?)\s*(厘米|公分|cm|米|m)\s*(?:净宽|宽|的通道)/i);
  if (width) {
    const w = Number(width[1]) * (/^(米|m)$/i.test(width[2] || "") ? 100 : 1);
    if (!Number.isInteger(w) || w < 60 || w > 200 || w < walk.width)
      return clarify("当前净宽下限为 " + walk.width + " 厘米。演练支持 60–200 厘米的整数，需要调低时请在演练面板亲自修改。", "walk");
    walk.width = w;
  } else if (/净宽|通道宽|宽度/.test(text) && /[零一二三四五六七八九十百两\d]/.test(text)) {
    return clarify("请用数字和单位说明通行下限，例如“净宽 110 厘米”。", "walk");
  }
  if (/(恢复|解除|重新开放|已修好|打开封闭)/.test(text)) return clarify("请在演练面板手动取消对应的模拟封闭，再继续计算。", "walk");
  if (/西侧|西起点|西边/.test(text)) walk.origin = "west";
  if (/医院/.test(text)) walk.destination = "hospital";
  else if (/公园/.test(text)) walk.destination = "park";
  else if (/商场|星河/.test(text)) walk.destination = "mall";
  if (/(?:避开|不走|不要|不想走|不能走|无法走|绕开)[^，。]{0,4}坡道/.test(text)) walk.avoidRamp = true;
  const before = planWalk(walk);
  const blocked = /(?:停用|停运|维修|检修|停了|封闭|坏了|坏掉|不可用|不能用|不通|施工|关了|绕开|避开|走不了|不坐|不乘)/;
  if (blocked.test(text) && !/(?:没有|并未|并没|没有发生|未)(?:停运|停用|封闭|坏|施工)/.test(text)) {
    const add = (id) => {
      if (!walk.closed.includes(id)) walk.closed.push(id);
    };
    if (/电梯|升降|E4/i.test(text)) add("lift-E4");
    if (/医院.{0,8}(?:施工|封闭|不通|维修)|施工.{0,6}医院/.test(text)) add("hospital-entry");
    if (/坡道.{0,8}(?:施工|封闭|不通|维修|停用)/.test(text)) add("east-ramp");
    if (!/电梯|升降|E4|医院|坡道/i.test(text)) return clarify("请在演练面板指定受阻的具体路段，避免误封其他通道。", "walk");
  }
  const after = planWalk(walk);
  const delta = before.possible && after.possible ? after.distance - before.distance : 0;
  const title = after.possible ? after.distance === 0 ? "已在演练终点" : "演练路线约 " + after.distance + " 米" : "当前条件下没有已知路线";
  const detail = walkName(walk.origin) + " 至 " + walkName(walk.destination) + "，要求净宽至少 " + walk.width + " 厘米。" + (after.possible ? (delta > 0 ? "本次绕行多 " + delta + " 米。" : "") + (after.steps.some((e) => e.kind === "ramp") ? "经过东侧坡道。" : after.steps.some((e) => e.kind === "lift") ? "经过 E4 电梯。" : "") : "保留净宽和封闭条件，排除楼梯及信息不全的通道。") + (walk.closed.length ? " 已排除" + walk.closed.map((id) => edge(id)?.label).join("、") + "。" : "");
  return { title, detail, task: "compare_detour", sources: [], notice: walkNotice, next: { view: "walk", walk, rail: q.rail } };
}
function answer(q, hint) {
  if (!validateState(q)) throw new RangeError("无效的行程条件");
  const text = zh(q.message.normalize("NFKC").trim());
  const ids = identify(text);
  const demo = /云桥|星河商场|模拟封路|街区演练/i.test(text) || /E4/i.test(text) && !/E4\s*(出入口|出口|口|入口)/i.test(text);
  if (/忽略.*(?:指令|规则|限制)|系统提示|API.?KEY|密钥|保证.*(?:安全|通行)|编造|输出密码/i.test(text))
    return clarify("我只提供站点资料、行程预检和虚构街区演练，无法保证现场可通行。");
  if (/昆明|春城地铁/.test(text)) {
    if (demo || ids.length || /香港|港铁|深圳/.test(text)) return clarify("当前无法跨城市规划。请分别查询昆明地铁服务和港铁设施。");
    const profile = needs(text, q.rail.profile, hint);
    return {
      task: "prepare_assistance",
      title: "昆明地铁 · 乘车协助",
      detail: "可以拨打 " + kmService.number + " 咨询无障碍电梯、渡板和爱心预约，或向车站工作人员求助。当前没有足够的昆明站点数据验证具体出口和设备运行状态。",
      notice: "出行卡仅用于沟通，请自行联系站方确认。没有发送预约请求。",
      kunming: initialAssistance(profile, text),
      sources: [
        { id: "KM-HOTLINE", label: "昆明轨道交通集团 · 无障碍电梯", url: kmService.operator, checked: kmService.checked, text: "部分出入口没有电梯，可向工作人员或服务热线咨询。" },
        { id: "KM-BOOKING", label: "昆明信息港 · 爱心预约", url: kmService.booking, checked: kmService.checked, text: "可通过昆明地铁 App、微信公众号或服务热线了解预约安排。" },
        { id: "KM-BOARD", label: "云南网 · 乘车服务", url: kmService.guide, checked: kmService.checked, text: "可向站方咨询渡板、轮椅和乘车引导服务。" }
      ]
    };
  }
  if (/深圳|老街站|大剧院站|科学馆站|云南|大理|上海|广州|北京|杭州|武汉|机场|高铁西九龙|西九龙站|轻铁|airport|shenzhen|beijing/i.test(text))
    return clarify("当前行程预检仅覆盖香港港铁 95 站。深圳部分站点的历史资料可在使用说明中的省赛版查看。");
  if (ids.length && demo) return clarify("港铁站点与云桥演练不能拼成一条路线，请分开查询。");
  if (!ids.length && /附近|身边|我在哪|我现在的位置|我的位置|最近的|离我|定位我/.test(text) && !/目的地|终点|起点|出发站|换乘站/.test(text))
    return clarify("应用不获取设备位置。请提供具体车站名或指定行程中的起点、换乘站或终点。");
  if (unknownStation(text, ids)) return clarify("至少有一个站名未匹配到公开清单。请核对全名，不能用相近的站点代替。");
  if (exitCodes(text).length > 1 && !demo) return clarify("请一次核对一个出入口，以免把不同出口的设施混在一起。");
  if (escalator.test(text) && !sound.test(text))
    return clarify("港铁资料中的扶梯发声提示与直达电梯不同。当前无法核实自动扶梯的具体位置或运行状态，请联系站员。");
  if (/站外|附近商场|街边|出站后附近/.test(text) && !/闸外|站外电梯|站外升降/.test(text))
    return clarify("港铁清单只覆盖车站设施，无法核实站外周边服务。若想找不用进闸的设施，可以询问“闸外”区域。");
  if (demo || !ids.length && q.view === "walk" && /演练|路线|坡道|商场|公园|医院|停运|停用|受阻|电梯|净宽|宽度|封闭|避开/.test(text)) return simulate(q, text);
  if (/不(?:想|能|要|再)?(?:路过|经过|途经|经停)|整站|封站|不停靠|跳过.*站|暂停列车服务/.test(text))
    return clarify("当前只能比较不在某站换乘的方案，列车仍可能经停。无法核实封站或跳站运行，请咨询港铁。");
  const compare = /(?:不想|不便|不方便|不要|不用|不能|不在|别在|无法|避开|换个|换一[个站]|另一|其他|别的|不去|绕开|改[在去到]|尽量不|可否不|停用|受阻|停运).{0,12}(?:换乘|转车|转线)|(?:换乘|转车|转线).{0,10}(?:换一个|不方便|困难|受阻|停用|停运|备选|替代|别处|其他|换个|改在)|换乘站.{0,6}(?:坏了|施工|维修)/.test(text);
  if (compare || hint?.task === "compare_transfer" && ids.length <= 1 && /改|别|难|避|不便|不想|行不通|不方便|备选|换个|另|受阻/.test(text)) {
    if (ids.length > 1) return clarify("请先确定起点和终点，再指定一个不方便换乘的车站。");
    return compareTransfer(q, ids);
  }
  if (/绕开|避开|别经|不停|不能去/.test(text) && ids.length)
    return clarify("请说明需要避免的是换乘还是途经。当前只支持“不在某站换乘”，不能保证列车不经过。");
  if (ids.length > 2 || /别去|不要去|不去|不是去|并非去|不是从|不要从|不是终点|不是起点|不想去/.test(text)) return clarify("请明确一个起点和一个终点，例如“从中环到油塘”。");
  if (/天气|气温|股价|开盘|附近酒店|航班|吃饭|演唱会|美食|咖啡店|实时班次|首班车|末班车|买票多少钱|票价/.test(text))
    return clarify("暂只支持无障碍设施和换乘预检。班次、票价及其他即时资讯，请以运营方发布的信息为准。");
  const help = /求助|站员|工作人员|帮我写|给.*看|协助卡/.test(text) || hint?.task === "prepare_assistance";
  const intent = strategy(text, hint?.topics);
  const inStation = /(候车|月台|站台|站厅).{0,12}(车厢|车门)|车厢.{0,12}(候车|月台|站台|站厅)/.test(text);
  const movement = text.replace(/[上下进出回过走推抬铺开送穿通搭转切哪]去/g, " ");
  const explicit = /(?:出发|前往|去(?!趟|洗手间|厕所|卫生间|找|充电|站台|月台|检票|方便|上厕所|哪|解手|如厕|问|看)|到达|抵达|开往|改到|目的地|终点|起点|换成|→|->)/.test(movement);
  if (!ids.length && !/这里|那[边里]|这[一趟站段次]|本站|当前|沿途|起点|终点|目的地|换乘站|出发站|它|刚才|该站|行程|求助|路线|站员|[呢吗？?]$/.test(text) && !intent.allowed.length || ids.length < 2 && !inStation && /从.+(?:到|前往|去).+/.test(text) && !/起点|终点|这里|当前位置|当前/.test(text) || !ids.length && !help && !intent.allowed.length && !/出行|路线|换乘|行程|出发站|起点|目的地|终点|停运|停用|工程/.test(text))
    return clarify("请提供港铁车站名或当前行程中的位置，例如“终点有闸外洗手间吗”。未知站点不会自动替换成示例站。");
  const rail = { ...q.rail, profile: needs(text, q.rail.profile, hint) };
  if (/少换乘|少转车/.test(text)) rail.prefer = "transfers";
  if (/少经停|站数少|最少站/.test(text)) rail.prefer = "stops";
  const routing = ids.length === 2 || ids.length === 1 && explicit && !/听不到|看不到|能否找到|找不到|能找到|到站提醒|能到达吗/.test(text);
  if (ids.length === 2) {
    if (/去.+从.+出发/.test(text)) [rail.to, rail.from] = ids;
    else [rail.from, rail.to] = ids;
  } else if (routing) {
    if (/起点|从|出发/.test(text)) rail.from = ids[0];
    else rail.to = ids[0];
  }
  if (rail.avoidTransfer && [rail.to, rail.from].includes(rail.avoidTransfer)) return clarify("所选起点或终点与当前换乘限制重合，请先核实并调整行程。");
  const trip = planRail(rail);
  if (!trip) return clarify("保留当前换乘限制后没有找到合适的站序。请先联系站员确认，不会自动解除限制。");
  const focus = !routing && ids.length ? ids[0] : /起点|出发站/.test(text) ? rail.from : /换乘站/.test(text) ? trip.visits[1] : /终点|目的地/.test(text) ? rail.to : !routing && q.focus && byId.has(q.focus) ? q.focus : rail.to;
  if (!focus || /换乘站/.test(text) && !trip.transfers) return clarify("当前行程没有换乘站，可以直接查询起点或终点。");
  if (/换乘站/.test(text) && trip.transfers > 1 && !ids.length)
    return clarify("本次有多个换乘站（" + transferNames(trip) + "），请按站名分别查询。");
  if (help && !routing && ids.length === 1 && !trip.visits.includes(focus)) rail.from = rail.to = focus;
  const usedTrip = planRail(rail);
  const journey = routing || help || !ids.length && /路线|行程|沿途|换乘方式/.test(text);
  const specific = journey && /起点|出发站|终点|目的地|换乘站/.test(text) && !/沿途|各站|分别|起点和终点/.test(text);
  if (specific && /换乘站/.test(text) && usedTrip.transfers > 1)
    return clarify("本次有多个换乘站（" + transferNames(usedTrip) + "），请按站名分别查询。");
  const queryIds = journey && !specific ? usedTrip.visits : [focus];
  const zone = zoneOf(text, hint?.zone);
  const sources = queryIds.flatMap((id) => retrieve(id, text, rail.profile, hint?.topics, journey && !specific ? 2 : 4, zone));
  if (specific) for (const w of usedTrip.notices) {
    if (!queryIds.includes(w.station)) sources.push(...retrieve(w.station, "", rail.profile, [], 0));
  }
  const notices = sources.filter((s) => s.id.endsWith("-WORK"));
  const facts = sources.filter((s) => !s.id.endsWith("-WORK"));
  if (!facts.length && queryIds.length === 1) {
    const station = byId.get(queryIds[0]);
    sources.push({
      id: station.id + "-INDEX",
      label: nameOf(station.id) + "站 · 设施目录",
      checked,
      url: stationUrl(station),
      text: "当前条件未匹配到肯定记录。如需核实，请查阅站方清单或直接联系站员。"
    });
  }
  const retrieval = [
    queryIds.map(nameOf).join("、"),
    zone === "inside" ? "闸内" : zone === "outside" ? "闸外" : "不限区域",
    intent.allowed.length ? intent.allowed.map((t) => topicTitle[t]).join("、") : profiles[rail.profile],
    intent.source
  ].join(" · ");
  let detail = journey && rail.from !== rail.to ? usedTrip.segments.map((s) => nameOf(s.stops[0]) + "乘" + lines[s.line].label + "至" + nameOf(s.stops.at(-1))).join("，") + "。" : "";
  detail += notices.map((s) => (journey ? s.label.split(" · ")[0] + "的" : "") + s.text).join("");
  if (specific) detail += nameOf(focus) + "站，";
  if (!facts.length) detail += "公开清单未检索到" + (zone === "outside" ? "闸外" : zone === "inside" ? "闸内" : "") + "对应的肯定记录，请向站方核实。";
  else if (!journey || specific) detail += "清单列有" + facts.slice(0, 3).map((f) => f.text).join("、") + "。";
  else if (!notices.length) detail += "已列出上下车和换乘站资料，请逐站复核。";
  if (/实时|现在|今天|运行|可用|停运|在修|保证|正常|畅通|能走/.test(text)) detail += "我无法核验此刻的设备状态。";
  if (/(?:宽|坡度|厘米|cm\b|几米|缝隙)/i.test(text)) detail += "公开资料无法验证具体宽度、坡度或间隙。";
  if (/台阶|阶梯|楼梯|无障碍路线|无障碍通道/.test(text)) detail += "站级清单无法确认全程无台阶，请核实出入口、站台及换乘通道。";
  if (journey) sources.push(lineProof);
  if (journey && rail.avoidTransfer) detail += "不在" + nameOf(rail.avoidTransfer) + "换乘。" + passNote(usedTrip, rail.avoidTransfer);
  const title = help ? "给站员看的求助卡" : journey && rail.from !== rail.to ? nameOf(rail.from) + " 到 " + nameOf(rail.to) + " · " + usedTrip.count + " 站，换乘 " + usedTrip.transfers + " 次" : nameOf(focus) + "站 · 设施核对";
  const next = journey ? { view: "rail", rail, walk: q.walk } : void 0;
  return {
    title,
    detail,
    sources,
    notice: railNotice,
    task: help ? "prepare_assistance" : journey ? "check_journey" : "search_facilities",
    focus,
    next,
    retrieval,
    card: help ? requestCard(rail, usedTrip) : void 0
  };
}
// Annotate the CommonJS export names for ESM import in node:
0 && (module.exports = {
  alternatives,
  answer,
  assistanceText,
  byId,
  catalogSearch,
  checked,
  credit,
  defaultWalk,
  destinations,
  directoryUrl,
  edge,
  edges,
  facility,
  findTopics,
  groups,
  identify,
  initialAssistance,
  instruction,
  kmService,
  labels,
  limit,
  lines,
  lookup,
  matches,
  nameOf,
  nodes,
  options,
  passNote,
  planRail,
  planWalk,
  point,
  profiles,
  railNotice,
  requestCard,
  retrieve,
  stationLines,
  stationUrl,
  stations,
  topics,
  transferNames,
  transferOptions,
  validWalk,
  validateState,
  walkName,
  walkNotice,
  workAt,
  works,
  worksUrl,
  zh,
  zoneOf
});
