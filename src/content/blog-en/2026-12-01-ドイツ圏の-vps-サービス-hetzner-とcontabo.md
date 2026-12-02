---
title: "VPS Services in Germany: Hetzner and Contabo"
description: "A cyber-themed attack-monitoring dashboard showed one of my
  favorite VPS services among the sources of attacks from Germany and called for
  IP restrictions, so I am taking another look at and introducing Hetzner and
  Contabo in Germany."
pubDate: 2026-12-01
updatedDate: 2026-12-01
draft: false
---
I usually build servers for personal development in the cloud. This is to reduce the load on my local machine and run heavy build processes and similar tasks on the cloud side.

In addition, with AI-driven development becoming more common, I have more opportunities to work in parallel using multiple worktrees. Wanting to increase the number of tasks that can run simultaneously is another reason I use the cloud.

This time, I will introduce the two VPS services I use as of fall 2026.

## The Evolution of My Development Environment

There have been several periods when I considered moving my development environment to the cloud. The general progression was as follows:

- 2000s: Operated a server at home.
- Early 2010s: Moved the server to the cloud as cloud services became more widespread. However, I continued developing locally.
- Late 2010s: As VS Code became more widespread and I began developing on multiple machines, I also prepared development environments in the cloud.
- Early 2020s: As the price ranges and options for cloud services expanded, I made a full-scale transition to cloud-based development environments.
- Present: The machine resources required have increased sharply due to AI-driven development. I subscribe to multiple inexpensive VPS instances and cluster them.

I originally developed using multiple machines, but my experience at Mozilla was also part of the background that led me to adopt the idea of running processes on the cloud side.

When I worked at Mozilla, a CI environment called a “try server” was available for developers. It allowed full builds, which took about 50 minutes, and the subsequent tests to be run on the server side.

I also used distributed builds with tools such as [icecream](https://github.com/icecc/icecream), so I think it gradually became natural for me to leave build processing to machines other than my local one.

I currently use Hetzner and Contabo in Germany. Both offer good cost performance, and the fact that their policies and contractual terms regarding data protection are publicly available was also a factor in choosing them.

From here, I will introduce the characteristics of each service and how they handle data.

## Hetzner

![Screenshot 2026-12-01 152108.png](/images/Screenshot%202026-12-01%20152108.png)

Hetzner is a long-established German hosting provider founded in 1997. According to its [company profile](https://www.hetzner.com/unternehmen/ueber-uns/), it operates large-scale data centers in Nuremberg and Falkenstein in Germany, as well as Helsinki in Finland. It has also expanded to locations in the United States and Singapore.

One of its features is its price-focused “Cost-Optimized” plans. These plans achieve low prices by using relatively older generations of CPUs. This policy is also explained on the [official plan page](https://www.hetzner.com/cloud/cost-optimized/).

However, these plans may run out of stock. I sometimes wait for the instance I want to be restocked while checking availability through the API.

There is also a service called “Server Auction,” which allows you to rent dedicated servers one at a time.

### Pricing Examples

![Screenshot 2026-12-01 152702.png](/images/Screenshot%202026-12-01%20152702.png)

When I checked, the CAX31 was available from US$25.59 per month with a configuration of 8 vCPUs and 16 GB of memory. Since the CAX series is Arm-based, you need to check whether the development tools and container images you use are compatible. [Plan specifications](https://www.hetzner.com/cloud/cost-optimized/)

When comparing prices with other services, you need to consider not only the number of vCPUs and the amount of memory, but also differences in CPU generation and architecture, storage, data transfer allowances, and other factors.

※ The prices in this article are the displayed prices at the time of checking. When signing up, be sure to check the applicable conditions, including taxes, IPv4 address fees, region, and contract period.

### Data Handling

Hetzner publishes a data processing agreement, the “DPA (Data Processing Agreement),” based on Article 28 of the GDPR. It defines the rights and obligations of the customer and Hetzner, the purposes for processing personal data, and the technical and organizational measures for protecting data. [Overview of the DPA](https://docs.hetzner.com/general/company-and-policy/data-protection-at-hetzner/#data-processing-agreement-in-short-dpa)

The [DPA text and appendices](https://www.hetzner.com/AV/DPA_en.pdf) also provide information about the return and deletion of data, as well as subprocessors. For its locations in the United States and Singapore, affiliates of NTT Global Data Centers and others are listed.

In addition, the [page concerning the Digital Services Act (DSA)](https://www.hetzner.com/legal/digital-services-act/) describes its response to reports of illegal content and its policies for dealing with misuse. It also states that it monitors communication metadata for the purpose of detecting and mitigating network scans and DDoS attacks.

Documents like these can serve as a basis for judging how a provider handles data. However, it is not possible to conclude from the DPA or the DSA explanation that all monitoring or legal disclosure of data will never occur.

## Contabo

![Screenshot 2026-12-01 153021.png](/images/Screenshot%202026-12-01%20153021.png)

Contabo is also a VPS hosting provider from Germany. According to its [company profile](https://contabo.com/en/about-us/), it began offering services in 2003. In addition to Europe, it provides services in Asia, including Singapore and Japan. [Available regions](https://contabo.com/en/vps/)

Its defining feature is its low pricing relative to the amount of memory and number of vCPUs. When I checked, a plan with 4 vCPUs and 8 GB of memory was available from US$5.28 per month.

![Screenshot 2026-12-01 155409.png](/images/Screenshot%202026-12-01%20155409.png)

Within the scope of my comparison, I had the impression that it was easier to secure a larger amount of memory at a lower price than with Hetzner. With a budget close to the Hetzner configuration mentioned earlier, a plan with 12 vCPUs and 48 GB of memory is also an option.

However, the actual processing performance is not necessarily the same even when the number of vCPUs is the same. Since Contabo’s Core VPS uses a shared CPU configuration, it would be a good idea to measure build times and other metrics in practice and determine whether it suits your use case. [Product specifications](https://docs.contabo.com/docs/servers-hosting/vps/)

Pricing also varies depending on the contract period and promotions. You need to check not only the displayed monthly equivalent price, but also the total amount paid, initial fees, and additional charges based on the region. [Pricing and contract terms](https://contabo.com/en/vps/)

### Data Handling

Contabo’s [privacy policy](https://contabo.com/en/legal/privacy/) describes the purposes for which personal data is used, as well as rights under the GDPR, including disclosure, correction, and deletion.

It also publishes a [DSA transparency report](https://contabo.com/en/legal/dsa-transparency/). This reports on cooperation with authorities in EU member states and responses to reports of illegal content.

This makes it possible to check the policies on data protection and the policies for dealing with misuse and illegal content separately.

## Note: Communication Latency from Japan to Europe

Communication latency is something that requires particular attention when using these services.

Since the servers I use are in Europe, connecting from Japan results in latency corresponding to the distance. With an SSH connection, I notice a slight pause between pressing a key and seeing the character appear.

For reference, I measured the time required to establish a TCP connection to the SSH port using PowerShell.

```
(Measure-Command {
    $c = New-Object System.Net.Sockets.TcpClient
    $c.Connect("xx.xx.xx.xx", 22)
    $c.Close()
}).TotalMilliseconds
```

The results of four measurements for each of the two destinations were as follows.

| Measurement | Destination A | Destination B |
| --- | ----------- | ----------- |
| 1st | 292.8193 ms | 309.7184 ms |
| 2nd | 276.8919 ms | 297.2291 ms |
| 3rd | 277.3811 ms | 297.3106 ms |
| 4th | 278.2539 ms | 297.4322 ms |

In this measurement, the TCP connection took approximately 280–310 ms. However, this value includes the time required for the connection process, so it is not a precise measurement of the round-trip latency of the network itself.

I think this kind of latency would be noticeable for interactive operations that require quick responses or real-time communications where low latency is important. On the other hand, for uses such as builds and batch processing, where a substantial amount of processing is performed on the server side, I find it relatively easy to accept.

For video streaming as well, latency alone does not determine whether a service is suitable. Suitability varies depending on factors such as whether the stream is live or on demand, whether sufficient bandwidth is available, and whether a CDN is used.

Since I use these servers as development machines, this level of latency is within an acceptable range for me. I continue to use them in my everyday development.

Note that these measurement results are limited to connections to the European servers I use. The latency will not necessarily be the same in other regions offered by the two companies.

## Conclusion

I think Hetzner and Contabo are strong options when you want to set up a development environment in the cloud while keeping costs down.

There is communication latency when connecting from Japan to servers in Europe, but I find them easy to use for purposes that are less affected by latency, such as development builds, batch processing, and running AI agents. They also help reduce the load on my local machine and allow me to proceed with multiple tasks in parallel.

Regarding data handling, both companies publish relevant policies. It is important to check the contracting party, the region where data is stored, and the data protection conditions, then determine whether they suit your use case.

If you are considering a cloud-based development environment, consider adding Hetzner and Contabo to your list of candidates.
