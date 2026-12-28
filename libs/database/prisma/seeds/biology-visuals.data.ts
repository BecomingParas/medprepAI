export type BiologyFigureSeed = {
  filename: string;
  title: string;
  caption: string;
  altText: string;
  citation?: string;
  attribution?: string;
  license?: string;
};

export type BiologyFigureSectionSeed = {
  unitNodeCode: string;
  topicId: string;
  title: string;
  definition: string;
  figures: BiologyFigureSeed[];
};

const figure = (
  filename: string,
  title: string,
  caption: string,
  altText: string,
  extra: Pick<
    BiologyFigureSeed,
    'citation' | 'attribution' | 'license'
  > = {},
): BiologyFigureSeed => ({
  filename,
  title,
  caption,
  altText,
  ...extra,
});

export const biologyFigureSections: BiologyFigureSectionSeed[] = [
  {
    unitNodeCode: 'group-1/zoology/human-biology-and-physiology',
    topicId: 'BIOLOGY_BRAIN_AND_NERVOUS_SYSTEM',
    title: 'Brain and nervous system',
    definition:
      'Reference images of the cerebral lobes and major structures of the brain.',
    figures: [
      figure(
        'NqCpiBIJYFi-690jXf9rClBgdTp37M7mKXCorIU6CryAZD36b3ZfkdAfDLdq0hSN6RsFXnvH3_xi3z7IYpH5t219VimU2H_-ZQNFlB9hOU6274KwR8MRHN1CbJjHTYMahSa9dAqD3KsDnSFHIb4NP8dK0BQK_-b6DMjZsrtCqv5eFxG1se1ov-p9i9tNnn6f.jpg',
        'Lateral brain regions',
        'A labeled lateral view of the frontal, parietal, temporal and occipital lobes, brainstem and cerebellum.',
        'Lateral brain illustration with the four cerebral lobes, brainstem and cerebellum labeled.',
      ),
      figure(
        '8D_lyrvu6-k6sJS4VsVJfcpktnsKdvmUYb35waxaESZ2pRvWXXO8mWKSkSX0UuYTNJwkYqyaHbRxkGKGxvaEQ4SWlm4NGF7fDATmLRna0Vj4nVyoyyYM-yssL7UxcxOlsypRG0f4e8y2mjJwksMPv4Y9x4dmACoBdKI0EKihQl-lLPBR9wu6j3AaP3wzW8sO.jpg',
        'Cerebral lobes',
        'A colored brain model highlighting the frontal, parietal, temporal and occipital lobes.',
        'Three-dimensional brain model with the frontal, parietal, temporal and occipital lobes in different colors.',
      ),
      figure(
        'cjY8r1FLV2GvqZr2BNhjvPtmOC7DweKjz1dP3Dz2VJ2OtEbBv6YcEt_HXUI0eJFFkDTfHymtDbtgcGr-OJBIFm_JOzdLcqQDBxkl_hkTAUv4kUgxKdTqz6ZuAe1veesSK1jwQTzVMXRMbmNy7Egu1NHHfJOpePdS1IN1aVCrBU9LBwHURNV5bnFlhiITBf3q.jpg',
        'Colored brain regions',
        'A lateral brain illustration showing the colored cerebral lobes.',
        'Lateral brain illustration with the frontal, parietal, temporal and occipital regions colored.',
      ),
      figure(
        'OJhGxrz1r5EaGAsJa5yyUQbjgjWcJ0tiZEfVN7pTTSx3iSqmo9KHYKIPTkoinTAcNdfcVr6wjTEOxn9G3eoQfRU0NUbnW0fFev3BcrgET_AmYueLL9eLGjQMjSNyiIsn5MdhZP9mh4JaAycsjqiE51dgIkNmkxh160oxM114r4I6-0B5Xal-mW0_ZcZbPfww.jpg',
        'Brain lobes and cerebellum',
        'A three-dimensional lateral view labeling the cerebral lobes, cerebellum and spinal cord.',
        'Three-dimensional brain with the frontal, parietal, temporal and occipital lobes, cerebellum and spinal cord labeled.',
      ),
    ],
  },
  {
    unitNodeCode: 'group-1/zoology/human-biology-and-physiology',
    topicId: 'BIOLOGY_HEART_CIRCULATION',
    title: 'Heart and circulation',
    definition:
      'Reference images of the heart chambers, valves and circulation pathways.',
    figures: [
      figure(
        'hI3wIBNjUy9KIoypof0httQqmBOpsN4gVIeDbNp_wxzgJ3L5pqARxPTpE-LSJiRZzCpAdvLsJF4s40_Q2TGOxAhUKeB7Dh5FqdjQVgl-VODkPvu7JBxmj-9fmQKKs58i3Z93dLpSbGOQ_0ssCp1A3YT52cVc-AzUfY4qqTaVPEg7dUHEApajB2yuVgIitBSi.jpg',
        'Four-chamber heart and blood flow',
        'A labeled cross-section showing the four chambers, valves and direction of blood flow.',
        'Cross-section of the heart showing right and left atria and ventricles, valves, and blood-flow pathways.',
      ),
      figure(
        'cs2aodg5lT1wSX_BsyOSlT7m27F_vTQ03ljg4ekC8uoUpS2p3txv7h2691p-pyq50VwtBWDTlZuEzLMR_aJl-9q2fnPwGca5zsU8i8C1fDkq1SvSFNJwqE8ekr6isuO5cqBSXTb_N1oNfObJkyDwFxSuDIcwYsnIPE16Zdd-DPwYYancLDJ9Kt8STbJuJU7Z.jpg',
        'Heart cross-section',
        'A labeled anatomical illustration of the chambers, valves and major vessels.',
        'Labeled heart cross-section with chambers, valves, pulmonary vessels and venae cavae.',
        {
          citation: 'University of Dundee School of Medicine.',
          attribution: 'Illustration by Shepeen Kedir.',
          license: 'CC BY-NC-ND 4.0',
        },
      ),
      figure(
        'vlAl2iUA9ZfO84dHLUt5Fg_N05m0bgY-EphnmsDQ8JaZt0gHVTEyA9E_fiMsHDHq2amKfkPJTieG4uunyLzvLINJ_Vu7gfcan9OrfuC6BDoe5kMLWS673WI-Ur2zYRN8iSaZyv0JuhVkCwwxPOON7XHD8VCPG_hqp5FZA1CTikR3_Xf77btg4Ib8p63qpCQ3.jpg',
        'Heart chambers and valves',
        'A frontal section identifying the heart chambers, valves and major blood vessels.',
        'Frontal heart section labeled with the atria, ventricles, valves, aorta, pulmonary artery and venae cavae.',
        {
          citation: 'Pearson Education, Inc. (2010), copyright notice visible in the supplied image.',
          attribution: 'Copyright notice visible in the supplied image: Pearson Education, Inc. (2010).',
        },
      ),
      figure(
        'Ted1gM-DDKGAT-eQsAwk9gBn9Po1T-kX1NyyyGtWbXeA9ekV0qb4sT1O3Ru4JRMETwBkI3aFp7ETJUGv8ghQTHswDlBYpGPrSayzaJ5nKZm97HRYrH6bazpczuxv-vbUoDjpv64whIYtyaaXeSc2TM1d5WE2GvMCnyPb6j0xHMFHB5onUF7_F8LfMOSJjgZw.jpg',
        'Heart valves and chambers model',
        'A labeled anatomical model of the heart in section.',
        'Anatomical heart model showing the chambers, valves, chordae tendineae and major vessels.',
      ),
      figure(
        'aI-opFgLoJuOvv1YPJPJEr_h8TCIrdXv_YQFh2-pqimHWTDLbcvlt5JajKmzuvF1U8NzLM3U7QSMV8KthxeFpNHUeHnLGKk5MI5w5equbCpVOp1V0aVP2m-v6T2Sbo71fSTf6A3ZrEujOTJCbPhZKP4amu-q5uTmky1TJQWPU_YU6nTrRzy-aXU-KkyUS1kK.jpg',
        'Beating-heart dissection view',
        'A screenshot of a digital heart-dissection learning model.',
        'Digital educational interface showing a dissected heart and selectable anatomical structures.',
      ),
      figure(
        'BT9ljJ0XYYF22FplL3uHTLUPAptrejqDvoaxN4k4rorX5IB5myEFI-FKlsWZsT2BDLpXOCKYPYcmzRRtekv4hXs5SWAQjuN_37aiS7Q6uSFTjki11S5NTyizBOev7ryDGw7BsnNYmO-4HLektiOyS6XmIi02XX1wwVTJdYFfMkMSwpmOSjoVSoQTV1tO3Jwo.jpg',
        'Heart anatomy model',
        'A two-part model showing the external and internal anatomy of the heart.',
        'Two views of a labeled anatomical heart model showing major chambers and vessels.',
      ),
    ],
  },
  {
    unitNodeCode: 'group-1/zoology/human-biology-and-physiology',
    topicId: 'BIOLOGY_HUMAN_PHYSIOLOGY',
    title: 'Human body systems',
    definition:
      'A visual overview of major skeletal and muscular structures in the human body.',
    figures: [
      figure(
        'JS4xxi_i74akzZwiAnB1gZxFPqGyp_IQ9WGaM6Ajpid2Ka8_xY8A6mMC2nMrIUUb825AXMRRXNLSBn5Yt9ckGvJNZQiUAleVnl9ncNnpZhS3UE5ZeVJSaX7GEEJVHslJk7tW68U7s-_A7WwmVB998LqyI6SwoFZicEPuNSPA6N6E6mrxbsvFEkNA6KKzK9Ot.jpg',
        'Muscular and skeletal systems',
        'A front view comparing the superficial muscles with the underlying skeleton.',
        'Human anatomical model showing the muscular system on one side and skeleton on the other.',
      ),
    ],
  },
  {
    unitNodeCode: 'group-1/zoology/evolutionary-biology',
    topicId: 'BIOLOGY_HUMAN_EVOLUTION',
    title: 'Human evolution',
    definition:
      'Visual comparisons of hominin skulls, fossil forms and timelines.',
    figures: [
      figure(
        's7zFGWi--HLjvwDWjM95DlwwZaEgW2rOKexk_q90sOJtMX0oLbmY1_FYBx4kv5UVY590s-bdPq7ie7wv-mwwJRqqpirc0901YrGl2IitvQX_qhzCsNS9W6bP431LLCGFJzDwNajCV-xyDDn4cpz8ri-VQidupMJrdMdykavAMyxvVanFvl6ZgwxK6wHzyGvz.jpg',
        'Hominin skull comparisons',
        'A comparison of frontal and lateral skull reconstructions across selected hominin groups.',
        'Illustrated comparison of chimpanzee and fossil hominin skulls with labels and dates.',
      ),
      figure(
        'SSr5luflkkrQW94thiNb_uk4ilmRanYbXfbNLefy8roGLUjtXA0o0q8lsFEJbtnsBt6zXZ5H1i-mTTiJAUiYaS0qR4A2h_D9YDEV4c9r_vBc89alBtPcl9BhZwMJD59MlFX_6DCYk1ZD4tHTBc8x8D0W0aXLbXSe8Njb-mp5-NxCvoGbWf7LuShmeTcBSW6J.jpg',
        'Hominin fossil timeline',
        'A timeline comparing selected hominin fossils and estimated time ranges.',
        'Chart of hominin skull fossils placed along a timeline in millions of years.',
      ),
      figure(
        'FAkqk3RleUiS3FjR0ex2pD34Sy3gwSw12WbdPzC0r38War2P6iiiTcni94t07Ul1U1Vf7h2y1UbLpjYmCxT2QOcXagO7qRcM47X1_k37wZrreUZVyfYYO8t9UoX51GifU9bLta-V2VS8_dQ4wcE0h3A0l6EK40wlf3UTk7DcgTpnrk7CYXHO5B9tsYcpkuEu.jpg',
        'Examples of hominid skulls',
        'A side-by-side illustration of selected hominid skull forms.',
        'Four illustrated hominid skulls labeled Australopithecus afarensis, Homo habilis, Homo neanderthalensis and Homo sapiens.',
        {
          citation: 'Evolution 3e, Figure 4.15 (2013).',
          attribution: 'Sinauer Associates, Inc.',
        },
      ),
      figure(
        '4L9NJZU7S9ke5W1b-vh5dG3hwN9P0MHHLeQJsQTvOhVMzu4MQrbB23KhJrCAgA6KyFO1KdIjInYr2CruQM1vAXf5ABBDOL0h0SjaoJv9IdRmKPNNCwSePYpten0XXiyI4293t8PWxuuyxChtkL-o8bFun37zHuT-EJ-1-SH3p5aQRj3dN5UCDklErxfgiOVc.jpg',
        'Hominin brain-size and time chart',
        'A chart comparing estimated brain capacity and fossil ages for selected hominins.',
        'Hominin skull comparison chart with brain-capacity and age axes.',
      ),
    ],
  },
  {
    unitNodeCode: 'group-1/zoology/study-of-selected-animals',
    topicId: 'BIOLOGY_FROG_ANATOMY',
    title: 'Frog anatomy',
    definition:
      'Reference images of frog internal anatomy and a dissectible model.',
    figures: [
      figure(
        'qWJO8h-6DwfAi_0frMjZocSYRaI2J6aaq7z2UeKN0LsDr9cs6exypik07YV_gZSNNaA60tC8BFEWaAve7vsQgaIWuK1w8ZVB9O9YjnSxx0amnlyJp8lWECKy-sIR7a2tHL1D8195FQ8uO8hmeycd3f7DQiM2hcOx7OWseOzZ2BMxrH5ufA4CNWsOJlqW4PMH.jpg',
        'Frog internal anatomy',
        'A cutaway view of a frog model showing major internal organs.',
        'Frog anatomy model opened to reveal internal organs and body structures.',
      ),
      figure(
        'TnOKcrYdO1-Squob5938AbrDunmUhwmRll8tYzsjkTuEz9gT_CCi8GgLpk9r6HAMYDPUQddTWn9cwVN0aMhGtQn5ny2uTryiRRtSZXnIiN1Ys8ULia0AXIkVXREeMewj-fSvEC9ZZSOl09abSmoNGmfEt7LWRKOCjIosSMEAq8DrIvgFdHqG2B2_rNUUstKP.jpg',
        'Dissectible frog model',
        'A three-dimensional model showing the frog body and internal structures.',
        'Green frog anatomical model opened to show internal structures.',
      ),
    ],
  },
  {
    unitNodeCode: 'group-1/botany/cell-biology',
    topicId: 'BIOLOGY_CELLS',
    title: 'Cell structures',
    definition:
      'Compare plant and animal cells and identify the organelles shown in each reference image.',
    figures: [
      figure(
        'oBZWm1Ou9qhm4RFz_sUchKJFyVwAF_Jp6_b6RvDJQDIy_84F3soQm_n3Sa46SD6ZYYQjrp-7hqT1i-9jhaABc5JTBMmTFAv0RxD6PczCmYje7wTqu_1BkKKOA77bhSXPG40Iak07EKi-t0H0jE55M6PPn0ezVBjjFGGk6Sr3OcMSMEq8e_mjIK6vvnZ7vBZD.jpg',
        'Animal cell organelles',
        'A labeled animal-cell illustration identifying major organelles.',
        'Labeled animal cell with cell membrane, nucleus, mitochondria, Golgi apparatus, ribosomes and other organelles.',
      ),
      figure(
        'Tt8284IpqduRCnSxSbXWYGEy3qqY31vNEeSi3dp32t03D2QbZNAbn56emk1YGpFkfoUU9hduUEHFfb1AhyLvjjq9xYYfgZYQIFK2BVWvqykQiTp0Wnj-UCDi0LErlrbgDYv7IUX1iSYxrhXgB2NSjQAik-gHz22OtmGojGuEuFIxdo3-OinSKTKg57nAsDGA.jpg',
        'Plant cell anatomy',
        'A labeled plant-cell illustration highlighting the cell wall, chloroplasts and central vacuole.',
        'Plant cell diagram labeled with the cell wall, chloroplasts, vacuole, nucleus and other organelles.',
      ),
      figure(
        'w_Qy_Xkz1H6wVS3Jz1O-STqyEekggEkqkJsJTH5kFigJ_iwoTz--FERcFg8ciUunYmfaRRTD5X5oAIZ_wjK3yoR4v6ekC8kNUnylN0aqwU537_XZ4o9IleYfZjGPHQtJMvyq0SKe7Bsqrq-kZqTplYXPNl10eTQCie2gjfb9s-E5_jziq9Z-90P_ksZyOZDY.jpg',
        'Three-dimensional plant cell',
        'A model view of a plant cell with major structures labeled.',
        'Three-dimensional plant cell model with a cell wall, chloroplasts, nucleus and central vacuole.',
      ),
      figure(
        'JoYZu1s3aG2Ljr64oiVzvlzavaWYjyBzETkuHjkRxWuCvDvycCXmHoAIGuj3ahKTy4FHJr2dpkVs7h7FDc4nh9URIocCkGiu0kjOnUzXLQK9KtAgSiI_02_Z2bwpqz_v38_CEvRw62lnN5BcNv9Jzjl0lRCGbj9gsHaFfJ8BHMNlW2U_kZw3xn3ud9Dql36r.jpg',
        'Animal cell structures',
        'A labeled animal-cell diagram showing the nucleus and membrane-bound organelles.',
        'Animal cell with labeled nucleus, endoplasmic reticulum, mitochondria, Golgi apparatus and cell membrane.',
      ),
      figure(
        'EqQXNmIjr_aqHS1HfTvpMnWGTBMhp8chnNQe_NHLHB3fFP7AwIFcS1NV96-tgQKy-agx8S0q1oGDELVPwfvswCHeyWdn0ZsjN_oxQSsR0UVYkPfwHy_NBobWbC-SA6SfIWfjzu6DgiSfiaCtOPFdD12vCwz0Irjvm0g5Rf9Kk78x4sdAyCk5jh5V9XxcVWaO.jpg',
        'Plant cell structures',
        'A labeled plant-cell diagram showing plastids, cell wall and central vacuole.',
        'Plant cell with chloroplasts, cell wall, central vacuole and labeled organelles.',
      ),
      figure(
        'tx_YsB8EzL6gvv-E0q1iwyy83X6oyeHZu4CXYhB61bM-t5hOHqkyzPRHelKdkRryNSYC7cyOhgIJEm0Ftf-Ch95f2AJpZPMFYzUer7vYvlbl-35U2Tt4S0WuX3SZ-p6Wmu3bGD-Hc9xdbnI1iYPM7cwpYsphr00SGkJPYu8yoHeH7d4TCdLSE5snLpOSX1VT.jpg',
        'Animal cell and organelles',
        'A detailed image labeling organelles and their functions in an animal cell.',
        'Detailed animal cell with labeled plasma membrane, nucleus, mitochondria, Golgi apparatus and endoplasmic reticulum.',
      ),
      figure(
        'RMS312MnkrAeg8jG7J7Cx_l08RhqcRKMkEELnwK27RiiQhaRXL_9YTSGdD11OtQ3hWo4SnmzEoyelqo1qRSLyTctX7UoItS9SEPaGA1O6nO4bGCUeUyZHkK4Jy6y1nHiGqruPbuzSC0KKoI-SrdPLWL8Bth8czKOcG85ADd4gMfViBQaK3AYMiVvEAVcgyi3.jpg',
        'Animal cell structure',
        'A labeled animal cell showing several organelles and their locations.',
        'Animal cell structure diagram with nucleus, mitochondria, lysosome, ribosomes and endoplasmic reticulum labeled.',
      ),
      figure(
        'Dhr_YjUGRndMUpqH5wgB0dz8KrU2XbablK9wxiuYOjcMcBN-lvT-7HeZNsJcVCg032VyKagrgh8BDcTbxpuhP4Ay62KpuFv4kNbI3coK_OBLhPqjc2KdtvW6Tffc2y76eNiqIjqbUmntZ2PQZzMuNM3j1erGXbb7WizBN_d8DqINjTGQ5NUHby0JytbIw3MZ.jpg',
        'Plant cell organelles',
        'A labeled plant cell with a large central vacuole and chloroplasts.',
        'Plant cell diagram labeled with cell wall, cell membrane, chloroplasts, nucleus and central vacuole.',
      ),
      figure(
        '5NAa_Qp_VGfeFIPsGGtj_VqnsnyY9DmZt1JE9bzfL_Ad1RCNGeaq7L72S3Sftl2t1dnNe9SHr7v-fIochOkegi1bIIUnA1g79PbKxp52PzuftXVsi49taBenkK0T2ZSOB2hZ3wVYxw1z8-ciKJyXxwVtFUU2MLiOlPZnHXfGUhoHZjROruUkBz8cwyM569Rp.jpg',
        'Plant cell model',
        'A three-dimensional plant-cell model with the main organelles labeled.',
        'Three-dimensional plant cell showing the cell wall, central vacuole, chloroplasts and nucleus.',
      ),
      figure(
        'R_sWIVa_33-u19PbH3HAAjw44Sk73CNAOAQvo4ekUIKOvfWfkVy2sg-afx1IoSEyLxaWCBbLD74VoL992wt6W8HM2f_caepFg4jp8p9YVbyNi8VocmyLbGFJXskeLeibh7uSMZUF09VdZaMGkMsxILDE-8e4fcbaAAmup4rgtnEy7GhBnFxd7w_jEzPIdffy.jpg',
        'Plant cell model view',
        'An additional three-dimensional view of plant-cell organization.',
        'Three-dimensional plant cell model showing chloroplasts, nucleus, vacuole and cell boundary.',
      ),
    ],
  },
  {
    unitNodeCode: 'group-1/botany/genetics',
    topicId: 'BIOLOGY_DNA_REPLICATION',
    title: 'DNA structure and replication',
    definition:
      'Reference images of DNA, replication forks and proteins involved in genome copying.',
    figures: [
      figure(
        'goNGCWswiIPmhGSx_scc6ab9hRYJyfyps2YktN0RvnlXYUh_wXvlDFLMhFcEyK_y0GkYx1IAzV7hnQJprFiJ23ThU1wXeNrcL3RJ8s8f5oT5SN6lC1qVhK5lpdXPTmLdeosSK-y6H-c3np2nLGyZg23G1fn8dD0ZfZXi7Si_K-Jey5C5xCUsV1oXKhevbLop.jpg',
        'DNA-associated protein structure',
        'A molecular rendering of a protein interacting with a DNA strand.',
        'Molecular model of a protein complex bound to a DNA double helix.',
      ),
      figure(
        '_bY9Ppz9OZ9cyuQECyTq7ObALc3oXnbHSOeo21-y7Q1hMOs5qpqdinyHVUHKZe078C94jCJLj8fC0jmc_oxEkMOqeklp9EJHABjv1IiGGbMATWFh-HuT7BRI_phbc9WdnRvZYA52GvVTRzxga5G4v2Ufv6r7mj4N97oaG4dL4V7PLHW1-vkM5dAkY_N-8Rpv.jpg',
        'DNA replication process',
        'A diagram showing unwinding of parental DNA and synthesis of new strands.',
        'DNA replication diagram labeling the leading strand, lagging strand, DNA polymerase, helicase and ligase.',
      ),
      figure(
        '6Wy-9xU94hqnktpnS1zyFnDYyjDpKEk5KVJuH9YerYoPawdYSVpYIrpEwSCUIRjmUWfHWbtHkfcXBKwZWR-Fb6qfmVvWBh4CpDhI366GY6MhpnoCFnV4eL4XiStZlhmnnMwQVxTmd8Cfc7vLBslAi0NgfOtESjHsn1oUN2zEJqhW9ugUAqsRbM18x2ADqsHN.jpg',
        'DNA double-helix model',
        'A physical model illustrating the double-helical structure and nucleotide pairs.',
        'Colorful physical model of the DNA double helix with paired nucleotide bases.',
      ),
      figure(
        '5V4iEq1pIsYrqbKKVCIyV8sOhzi56uxR65s1qx6s694zjRA-vI89tLFIca1zgMhsMHmXIeyu72nYhU2DXyXhBzSYe8JAP7zG67s51kBZ9dxbQPBpAKvZzaqHfz40wA9H9K9C2gnDRMhxW06Ja0FcnRhc70zL3exebMTxAIZrOijP-dBZ_idUa2CmolCHs3fm.jpg',
        'DNA replication fork',
        'A diagram of bidirectional replication with leading and lagging strands.',
        'DNA replication fork with helicases, polymerases, primers and Okazaki fragments labeled.',
      ),
      figure(
        'XnFnWbf6MqrsOtJpeTGDWI6EttFobGvtXAbKZRWh9rOaf-6C4AAK-V29BedVnW4ZGyUbhcwRaigaXLfyIQ8ZfR3Te_MlnQZd--eKJqsLTcMjPCM7O-xh4RnfJyV1ja6KnTkiTRfrDUv6ze2fNrD0ccMBTl-G8fG6FE2uL1zgySWztQ7Qwc_1gQtqe0HSpQRz.jpg',
        'Replication origins and fork',
        'A diagram showing replication initiation and coordinated strand synthesis.',
        'DNA replication diagram showing the origin, helicases, polymerases, leading strand and lagging strand.',
      ),
      figure(
        'phXQWP7q-VgRWpzFY-c8VQ93qlQ6APZyLO462fwqFiorp1gnQpwNY0QvurDO_lqM3Svl2vs3Qzuez9nRi-GB1-qwj2hFYtJP0eU9Mz0idTe1mSxq672PB9B2a5D-FiCn_vfmaL7NotV60vBJj-pK05r6YtMovndseQT2ms7P8i49rN7-blpgXyy7opCtpbTF.jpg',
        'DNA replication overview',
        'A simplified scientific diagram of DNA strand separation and copying.',
        'DNA replication overview with template strands, new strands, DNA polymerase, helicase and ligase.',
      ),
      figure(
        'W7SZ2oAUtSF6S9HSJ0pM7risRU4GVSQKjYFTRtZfinln3AVgJWnYgwVhlvbFXtQoXec5GavLAGbK0hS2alSMZIbdGKoYrAJOC5KLhYnJSHry0A08V72zcLm2AZ24Mf9Ifkp4UmLPYEqmRyD6m0fIzJwYgYRgzdGx9Z6uSc9Bk-U4NrZf-Pos49P7rTFVu5xa.jpg',
        'DNA replication stages',
        'An illustrated sequence of DNA unwinding and new-strand assembly.',
        'DNA replication diagram labeling original templates, leading and lagging strands, primers and enzymes.',
      ),
      figure(
        'w4t8D6jE8Kczm96NiWWanY7uZe22AGCDxR2d0PH6t0LFizQlArEZr9GKln5LP5jBHVtXC_9ox4tKwU-s_175UhWVysMruxr7KbKzRuHZJ6QP43xigGVCPVJEmHDZD1Wge8xcaVFbWT7J3UuxP2wuoQ_7GbRTjobD7nnptwsabwqODoZAfP-jTMwjncDIzt7-.jpg',
        'DNA molecular model',
        'A physical molecular model representing the DNA double helix.',
        'Ball-and-stick model of a DNA double helix.',
      ),
    ],
  },
  {
    unitNodeCode: 'group-1/botany/plant-anatomy',
    topicId: 'BIOLOGY_PLANT_ANATOMY',
    title: 'Plant tissues and anatomy',
    definition:
      'Reference images of plant organs and the internal organization of roots, stems and leaves.',
    figures: [
      figure(
        '2iQAchrJjyqtto284HnvU5RpDXbK9exCsKJ-oGeITjtzD_Nd5X-uSFCaeEG7Vq9XfZh057J7STgARSbLPEHVuXE0G8LxEiYcnYTZEBU8vdWj9kUqeT5imUVLKQRlC_vFGoDC6_cb22nMwWs_TIgyRXRsNAhFTlQ198f5zmAPh4lME4Yl83XFHnQRNQDI8Chr.jpg',
        'Plant organs and tissue sections',
        'A composite diagram of a plant, root, stem and leaf tissues.',
        'Composite plant anatomy diagram showing the shoot and root systems and internal root, stem and leaf structures.',
      ),
      figure(
        'T4lGL-3dEEFw0YYL9PUDPPxIbzf_CGr2yghs_Eqi8OVEZSbQcVow3zs9JNVWbeHE_R53ext7kC6KFqh6_RK5taO0PEvj79uf_YaYd3xkkEsfkXWsw9xxVBPbuZi30q21EL12P1QYi7C1-vikgfIaxkXMXJJxieP__EUcpABTJRuBK4ZMIDyCwqMeZVe1O42i.jpg',
        'Root and leaf cross-sections',
        'A comparison of transverse root structure and internal dicot leaf structure.',
        'Two-panel diagram labeling tissues in a transverse root section and a dicot leaf section.',
      ),
      figure(
        'bOabWQniavzXj5G0kP-J8_B-SrcZjms4v3R28avYn-vklwaTqOiqGG-2CauYDMmm5tWRDtcLGeSMDz9XiQ0dExplLrJNasH2-LmxI5xZ8AYvmHZg4TsFGIL8flhIxiRxNzHIttiFDqbNwfV4OTQiGzgm-SWXoKHef0jXtv2Od1nKjwmXwkVVUgA9b5ZtB9m4.jpg',
        'Plant anatomy overview',
        'A labeled overview of plant organs and tissue layers.',
        'Plant anatomy illustration labeling leaves, stem, roots, xylem, phloem and tissue layers.',
      ),
      figure(
        '0PMRlaPd1KDYS230SfG9-dQM-VlB9tWyH9kxrTUREnl4gU6NR-nAyf1ilgFNUn9ZO_cp-wYdfBCqiZsFJfdfrduwJ_uM3znqjz49NphabsYQDwG2bvkltF0F39xHgYRk4yfojmS-AtIKl8L_oN3Ahc0x7oR6UsZLgH6qo4b8bxzlJjF13U1TzcMsfIUMGB1g.jpg',
        'Stem and root internal structure',
        'A diagram connecting a plant with internal stem and root sections.',
        'Plant illustration with labeled internal stem and root structures including vascular tissues.',
      ),
    ],
  },
  {
    unitNodeCode: 'group-1/botany/developmental-botany',
    topicId: 'BIOLOGY_FLOWER_STRUCTURE',
    title: 'Flower structure and reproduction',
    definition:
      'Reference images of flower structures and reproductive organs.',
    figures: [
      figure(
        'lzS1EbUYwLij63tT-5ZRiGgjLautqGut0jBatmSGPesOXfpxY5QQZqzdh9Di0DawLEUXq9E_TDoLTol-kWxclbfNvZteZYHZ6mGijinwBoxZr_H2CDYp5hnNv09yXtJrO2FnXN8XJha9w2mglUjELfrsDMbL5EXJXukLFBJIkxPor9RfZLYjRDhRv6Y68sbU.jpg',
        'Flower reproductive structures',
        'A longitudinal view of a flower showing the reproductive organs.',
        'Flower cross-section illustrating stamens, pistil, ovary and ovules.',
      ),
      figure(
        'r7LUmIm16Ptm17WS5sVj-d5-MQlwNnC8A7N20UWOYyfyjGcr4jqe0a-YaRExPH-yXyeR-4I0ngMCAVRexa9dYBR6Gs82g9fd50j80jul6X5QtVmLZxlPigGMxOuXoa0dl6pmjQmzstNUkfOFZLX7PYAptya32uc3Aod3QADR_OrVIBDqkdB6wFf9KBYHhx1E.jpg',
        'Flowering plant reproductive organs',
        'A model view showing the central reproductive structures of a flower.',
        'Three-dimensional flower model showing the pistil, stamens and ovary.',
      ),
      figure(
        'EC_FQx8GQBHSV7irPvLSP3Llr07VKfFOwmwyWEGlMOMG9GuiU5GnSuLQ0g6ORveSfNb2KWdWGFYD_inZ2tCbseimefR_d93Z5cLIcrqn-TZIbeh9_6sNSlSvBxWCQhLqUKIaSJD1Ieh6N4UDqPonYvbTMYhXlX2BepTqv2O5r92j3Ku4Qj60DLMtLZZMBFVj.jpg',
        'Flower model cross-section',
        'A physical flower model showing the pistil and surrounding floral parts.',
        'Physical cross-section model of a flower showing the ovary, ovules, stamens and petals.',
      ),
      figure(
        'V4lKMnIBCzvnDZEXNmCbsw9be_X2aZ7r2m1tIsNLKOBBr8WKSctdfk8W0tikobCowvyqsMbeId5_5ExJlTBxfzDMYLpeCgaHiNXhda6MXGn5Lu-5JPocrq-Jv6FsxIrMJkhqoWV1L3ivyanFk7yq4frlDLtXdXpfN1KzMqoPRO-AM1rAs8lUMOpj-fCohcVT.jpg',
        'Flower anatomy',
        'A three-dimensional view of a flower and its reproductive structures.',
        'Flower model showing petals, stamens, pistil and ovary.',
      ),
    ],
  },
];
