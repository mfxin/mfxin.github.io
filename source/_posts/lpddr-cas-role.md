---
title: LPDDR 中的 CAS 到底在做什么：从列地址选通到 RL/WL 与 WCK2CK Sync
date: 2026-12-19 16:58:00
updated: 2026-12-19 16:58:00
categories:
  - 内存技术
tags:
  - LPDDR
  - CAS
  - DRAM
  - JEDEC
slug: lpddr-cas-role
description: CAS 为什么曾经是“列地址选通”，到了 LPDDR5X/6 又变成了什么？从列地址、B3、WCK2CK Sync 到 RL 和 WL，理清 LPDDR 中 CAS 命令与延迟概念。
---

如果你刚开始读 LPDDR 手册，很容易被一组词同时拦住：**CAS command、CAS-2、B3、WCK2CK Sync、Write-X、RL、WL、CL、tCCD、tRCD**。它们都和“列访问”有点关系，但并不是同一个东西。

这篇文章把范围放宽，不只讲某一家或某一代 LPDDR。以 LPDDR4、LPDDR5/5X 的公开 datasheet 为主，再看一眼 LPDDR6（有时也写作 LP6），把 CAS 的来历、今天的职责和几个容易混淆的延迟概念串起来。

> **一句话版本**：今天的 LPDDR 里，CAS 已经不是一根“列地址选通引脚”，而是由 CA 总线编码的列访问相关命令。它在不同代际里的职责不同：LPDDR4 里它补齐列地址并完成列命令；LPDDR5X 里它退居“可选前置命令”，负责 B3、WCK2CK Sync、Write-X/Data Copy 等附加操作数。RL/WL 则是命令到数据的时间，不是“CAS 命令本身的延迟”。

<!-- more -->

## 先复习一下：一次读操作要经过哪些步骤

DRAM 的存储单元排成二维阵列。一次普通的读操作大致是：

1. **ACT（激活）**：打开某个 bank 的一行，把这一整行送进 sense amplifier。
2. **等待 tRCD**：从行激活到可以发出列命令，中间要等一段时间。
3. **READ / WRITE（列访问）**：指定 bank 和这一行里的起始列，启动一个数据突发。
4. **等待 RL / WL**：读数据要经过 RL 才从 DQ 出来；写数据要在 WL 之后被正确采样。

老式异步 DRAM 有 **RAS#（行地址选通）** 和 **CAS#（列地址选通）** 两根引脚：RAS 锁存行地址，CAS 锁存列地址。这就是“Column Address Strobe”的字面来源。

但到了现代 LPDDR，RAS/CAS 已经不再是两根独立引脚。命令和地址被编码到 **CA（Command/Address）总线** 上，由控制器按 CK 的节拍送给 DRAM。于是“CAS”这个词保留了下来，但含义变成了 **命令名**——不同代的标准里，这个命令具体做什么，要翻到对应的命令真值表才知道。

## LPDDR4：CAS-2 是列命令的另一半

在 LPDDR4 / LPDDR4X 里，一条命令通常要占两个 CK 周期。读操作不是一条 `READ` 就结束了，而是：

```text
RD-1 → CAS-2
WR-1 → CAS-2
```

`RD-1` / `WR-1` 先给出 bank、自动预充电、突发长度等信息，`CAS-2` 再补上其余列地址位，并完成整条读 / 写命令。相应地，LPDDR4 datasheet 在定义读延迟时写的是：**RL 从完成读命令的最后一个 CK 上升沿开始算**，通常就是 CAS-2 的第二个上升沿。

LPDDR4 中 CAS-2 不只服务于读写：MRR、部分 MPC 等命令也会用到它。所以在这个年代，CAS 还是比较“重”的命令阶段——它不是为了省引脚而存在的可有可无的修饰，而是列命令不可分割的一部分。

## LPDDR5 / 5X：READ/WRITE 自己就能列访问

到了 LPDDR5 / LPDDR5X，命令编码变得更紧凑：命令仍然是 CA 上的一段编码，但一条 READ 或 WRITE 本身已经携带 bank 和起始列地址，不再需要每条列命令都配一个“CAS-2 下半拍”。CAS 命令被保留下来，变成一个**可选的附加命令**。

LPDDR5X 的 datasheet 写得很明确：CAS 只在以下情况才需要：

- READ / WRITE 要使用某些可选低功耗功能（如 Write-X、Data Copy）时；
- READ 的突发起始地址位 **B3** 非零时；
- 要给紧随的读或写施加 **WCK2CK Sync**（`WS_RD`、`WS_WR`、`WS_FS`）时。

如果这些都不需要，控制器可以直接发送 READ / WRITE，不必先发 CAS。CAS 的操作数不是“粘滞配置”——它只对**紧邻的下一条 READ 或 WRITE** 有效。

<figure class="article-figure">
  <img src="/images/lpddr-cas-timeline.svg" alt="LPDDR5X 中可选的 CAS 命令位于 READ 或 WRITE 之前，提供 B3、WCK2CK Sync、Write-X 或 Data Copy 等操作数；READ 后经过 RL 出现 DQ 读数据，WRITE 后经过 WL 开始写入采样。" width="960" height="470" loading="lazy">
  <figcaption>图 1：LPDDR5X 中 CAS、READ/WRITE 与 RL/WL 的关系（示意，时间轴不按比例；手机上可左右滑动查看）</figcaption>
</figure>

### CAS 在 LPDDR5X 里具体能带什么

`CAS` 命令的 CA 位上带有几个操作数。查三星 LPDDR5X datasheet 的 CAS 操作数组合表，可以看到这些用途：

| 操作数 | 作用 |
| --- | --- |
| `B3` | 给 READ 指定非零的 burst 起始地址 / 顺序；正常起始列地址的某些低位不通过 CA 传输，B3 可以影响这次 burst 从哪一半开始 |
| `WS_WR`、`WS_RD`、`WS_FS` | 请求 WCK2CK Sync：分别面向随后的写、读，或快速同步 |
| `WRX`、`WXSA/WXSB` | Write-X 相关的控制位，属于可选低功耗功能 |
| `DC0–DC3` | Write Data Copy 的操作数，同样属于可选功能 |

一个例子是 **WCK2CK Sync**。LPDDR5 引入了频率更高的数据时钟 WCK，空闲时可以停掉以省电。再次发读/写之前，WCK 必须重新和 CK 建立确定的相位关系；这时就可以用带 `WS_*` 操作数的 CAS 命令，把“接下来的读/写需要同步”这个信息一并告诉 DRAM。

这也解释了为什么它仍然叫 CAS：它仍然是**列访问开始之前**、围绕“这次列访问该怎么做”的命令。只是到了 LPDDR5X，“选列”本身已经主要由 READ/WRITE 完成，CAS 负责的是补充条件。

## RL、WL、CL：别把所有延迟都叫 CAS Latency

读到这里，很容易问：“那 CAS latency 在哪里？”答案是要看语境。

在 DDR 系文档里，大家习惯说 **CL（CAS Latency）**，一般指读命令到读数据之间的延迟。但在 LPDDR4/5/5X/6 的 datasheet 里，更常出现的是 **RL（Read Latency）** 和 **WL（Write Latency）**。它们的计时基准要结合具体命令来看：

| 参数 | 计时起点 | 计时终点 / 含义 |
| --- | --- | --- |
| **RL** | LPDDR5X 中是启动 READ 命令的 CK 上升沿 | 第一个有效读数据还与 `tWCK2CK`、`tWCK2DQO` 有关；datasheet 给的表达式是 `RL × tCK + tWCK2CK + tWCK2DQO` |
| **WL** | 启动 WRITE 命令的 CK 上升沿 | 第一个有效 WCK 采样 / 写入时序以 `WL × tCK` 为基准，再叠加 WCK 与 DQ 的时序参数 |
| **tRCD** | ACT（行激活） | 到可以发列命令的最短间隔；不是 CAS latency |
| **tCCD** | 一条列命令 | 到下一条列命令的最小间隔；也不是 CAS latency |

LPDDR4 是两拍命令，所以它的 RL/WL 从 **CAS-2 的第二个上升沿**起算；LPDDR5X 的 READ/WRITE 是一条命令（CA 在上升沿和下降沿都采样），RL/WL 则从这条命令的起始 CK 上升沿起算。**换了一代，命令形态变了，计时的参考点也跟着变**，不能把旧代的公式直接套过来。

另外，LPDDR5X 的 RL 并不是随手设置的一个整数：它由模式寄存器（例如 MR2 中的 RL 设置）选择，实际可用值与 WCK:CK 比例、速率档位以及 Link ECC 等选项有关；WL 也在 MR1 中配置，并分 set A/B。控制器和 DRAM 必须选同一张表、同一个设置。配置错一个档位，训练看起来可能还“有波形”，但读写窗口已经偏了。

## 回到 LPDDR6：CAS 还在，但它不是旧定义的复活

LPDDR6 的双子通道、24-bit 通道、BL24 等概念容易抢走注意力，不过 JEDEC 公开的 JESD209-6 标准目录里仍然能看到 **CAS Command Timing Constraints**，并且有“通过带 WS 操作数的 CAS 命令做 WCK2CK Sync”以及 `CAS(WS_OFF)` 这样的时序图标题。

这说明在 LPDDR6 中，CAS 仍然是一条与列访问和 WCK 同步相关的辅助命令，而不是回到早期“一根 CAS 引脚选通列地址”的做法。与此同时，LPDDR6 把命令/地址放到每子通道 4 根 CA 上，命令编码、子通道结构和时序都和 LPDDR5X 不同。**不要把 LPDDR5X 的 B3 位位置、WS 位位置或 RL 表直接套到 LPDDR6 上**；到了具体设计，仍要以 JESD209-6 的命令真值表、模式寄存器和时序表为准。

如果你对 LPDDR6 的通道、速率和数据包还没有概念，可以先看之前的 [LPDDR6 总览](/2026/12/19/lpddr6-overview/)。

## 做验证时最容易踩的四个坑

1. **把 CAS 当作每条 READ 的必经前置**：在 LPDDR5X 里并非如此；只有需要 B3、WCK2CK Sync 或 Write-X / Data Copy 等操作时才需要。
2. **以为发出 CAS 就会出数据**：LPDDR5X 中 CAS 是附加命令，真正启动突发的是后面的 READ 或 WRITE；数据出现的时间还要等 RL。
3. **把 CAS 的操作数当作持久配置**：它们只对紧邻的下一条 READ/WRITE 有效；“上一条用了 Write-X，下一条还是 Write-X”这种假设是错的。
4. **拿 DDR 的 CL 直接填 LPDDR 的 RL**：名称相近但语义和设置方式不同。先确认当前代际的计时起点、WCK:CK ratio、set 选择和模式寄存器配置，再检查期望的 DQ 时间。

## 一页速记

- **词源**：CAS = Column Address Strobe，本来指锁存列地址的选通信号。
- **现代 LPDDR**：没有独立 CAS# 引脚；CAS 是 CA 总线上编码的命令名。
- **LPDDR4**：列命令是两拍，`RD-1/WR-1` 要跟 `CAS-2` 配合，CAS-2 补齐列地址，计时常从它的第二个上升沿起算。
- **LPDDR5X**：READ/WRITE 自带 bank 和起始列地址；CAS 是可选的附加命令，带 B3、WCK2CK Sync、Write-X、Data Copy 等操作数，只作用于紧邻的一次读写。
- **LPDDR6**：标准中仍有 CAS command timing 和通过 CAS 做 WCK2CK Sync 的机制；具体操作数编码以 JESD209-6 为准。
- **延迟**：RL 是读命令到读数据，WL 是写命令到写入时序；CL 是 DDR 文档里常见的说法，不要不加区分地等同。

## 参考资料

1. JEDEC, [LOW POWER DOUBLE DATA RATE (LPDDR) 5/5X — JESD209-5C](https://www.jedec.org/standards-documents/docs/jesd209-5c), 2023-07.
2. JEDEC, [LPDDR6 Standard — JESD209-6](https://www.jedec.org/standards-documents/docs/jesd209-6), 2025-07.
3. Samsung, [LPDDR5X SDRAM Datasheet — K3KL8L80DM-TGCT, Rev. 0.0](https://github.com/joyhpc/misc-tasks/blob/main/a5ed065b_b32a_lpddr5/datasheets_pcn/%5BDatasheet%5DLP5X_32Gb_D_245F_8.2x12.4_K3KL8L80DM-TGCT_Rev0.0.pdf).
4. Etron, [LPDDR4 SDRAM Datasheet — EM6LD/EM6LE/EM6LF series, Rev. 1.5](https://etron.com/wp-content/uploads/2023/05/EM6LD-EM6LE-EM6LF-x16-x32-LPDDR4_Rev-1.5.pdf), 2023-05.
5. JEDEC, [LPDDR6 Standard table of contents preview](https://store.accuristech.com/products/preview/3034017).
6. SK hynix, [LPDDR5X SDRAM Datasheet — H58GD6AK8BX091](https://www.iclee.com/upload/file/1780304825_3135.pdf), 2022-11.

> 本文依据公开标准目录、厂商 datasheet 和公开技术资料整理，资料截至 2026-12-19。具体位定义、命令组合和时序参数，请以所使用器件对应的 JEDEC 标准与厂商 datasheet 为准。
